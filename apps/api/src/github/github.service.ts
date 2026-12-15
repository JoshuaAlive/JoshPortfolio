import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateGitHubRepoDto } from './dto/github.dto';

interface GitHubApiRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  private: boolean;
  pushed_at: string | null;
}

@Injectable()
export class GitHubService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly config: ConfigService,
  ) {}

  async listPublicFeaturedRepositories() {
    return this.prisma.gitHubRepository.findMany({
      where: {
        isFeatured: true,
        isArchived: false,
      },
      orderBy: [{ displayOrder: 'asc' }, { starsCount: 'desc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        fullName: true,
        description: true,
        htmlUrl: true,
        homepageUrl: true,
        language: true,
        topics: true,
        starsCount: true,
        forksCount: true,
        githubUpdatedAt: true,
      },
    });
  }

  listAdminRepositories() {
    return this.prisma.gitHubRepository.findMany({
      orderBy: [{ isFeatured: 'desc' }, { displayOrder: 'asc' }, { starsCount: 'desc' }],
    });
  }

  async updateRepositorySelection(adminId: string, id: string, dto: UpdateGitHubRepoDto) {
    const existing = await this.prisma.gitHubRepository.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('GitHub repository not found');
    }

    const updated = await this.prisma.gitHubRepository.update({
      where: { id },
      data: {
        ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
        ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
      },
    });

    await this.audit.log({
      adminId,
      action: 'ADMIN_GITHUB_REPO_UPDATED',
      entityType: 'GitHubRepository',
      entityId: id,
      metadata: { isFeatured: updated.isFeatured, displayOrder: updated.displayOrder },
    });

    return updated;
  }

  async syncRepositories(adminId: string, overrideUsername?: string) {
    const username = (
      overrideUsername?.trim() ||
      this.config.get<string>('GITHUB_USERNAME')?.trim() ||
      ''
    ).trim();

    if (!username) {
      throw new BadRequestException(
        'GitHub username is required. Provide a username or set GITHUB_USERNAME on the backend.',
      );
    }

    const token = this.config.get<string>('GITHUB_TOKEN')?.trim();
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'josh-portfolio-api',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    let response: Response;
    try {
      response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated&type=owner`,
        { headers },
      );
    } catch {
      throw new ServiceUnavailableException(
        'Unable to reach GitHub API. Please check network connectivity and try again.',
      );
    }

    if (response.status === 404) {
      throw new NotFoundException(`GitHub user "${username}" was not found.`);
    }

    if (response.status === 403 || response.status === 429) {
      throw new ServiceUnavailableException(
        'GitHub API rate limit reached. Configure GITHUB_TOKEN on the backend or try again later.',
      );
    }

    if (!response.ok) {
      throw new ServiceUnavailableException(
        `GitHub API returned an unexpected error (${response.status}).`,
      );
    }

    const repos = (await response.json()) as GitHubApiRepo[];
    const publicRepos = repos.filter((repo) => !repo.private);
    const now = new Date();
    const seenIds: number[] = [];

    for (const repo of publicRepos) {
      seenIds.push(repo.id);
      await this.prisma.gitHubRepository.upsert({
        where: { githubId: repo.id },
        update: {
          name: repo.name,
          fullName: repo.full_name,
          description: repo.description,
          htmlUrl: repo.html_url,
          homepageUrl: repo.homepage || null,
          language: repo.language,
          topics: repo.topics ?? [],
          starsCount: repo.stargazers_count,
          forksCount: repo.forks_count,
          isFork: repo.fork,
          isArchived: repo.archived,
          githubUpdatedAt: repo.pushed_at ? new Date(repo.pushed_at) : null,
          lastSyncedAt: now,
        },
        create: {
          githubId: repo.id,
          name: repo.name,
          fullName: repo.full_name,
          description: repo.description,
          htmlUrl: repo.html_url,
          homepageUrl: repo.homepage || null,
          language: repo.language,
          topics: repo.topics ?? [],
          starsCount: repo.stargazers_count,
          forksCount: repo.forks_count,
          isFork: repo.fork,
          isArchived: repo.archived,
          isFeatured: false,
          displayOrder: 0,
          githubUpdatedAt: repo.pushed_at ? new Date(repo.pushed_at) : null,
          lastSyncedAt: now,
        },
      });
    }

    if (seenIds.length > 0) {
      await this.prisma.gitHubRepository.updateMany({
        where: { githubId: { notIn: seenIds } },
        data: { isArchived: true },
      });
    }

    await this.audit.log({
      adminId,
      action: 'ADMIN_GITHUB_SYNCED',
      entityType: 'GitHubRepository',
      metadata: { username, syncedCount: publicRepos.length },
    });

    return {
      username,
      syncedCount: publicRepos.length,
      repositories: await this.listAdminRepositories(),
    };
  }
}
