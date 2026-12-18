export interface PublicSocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon: string | null;
  displayOrder: number;
}

export interface PublicProfile {
  id: string;
  fullName: string;
  headline: string;
  shortBio: string;
  bio: string;
  location: string | null;
  email: string | null;
  avatarUrl: string | null;
  availabilityStatus: string | null;
  socialLinks: PublicSocialLink[];
}

export interface PublicSkill {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  proficiency: number | null;
  isFeatured: boolean;
  displayOrder: number;
}

export interface PublicSkillCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  displayOrder: number;
  skills: PublicSkill[];
}

export interface PublicSkillsResponse {
  categories: PublicSkillCategory[];
  featuredSkills: PublicSkill[];
}

export interface PublicProjectTechnology {
  id: string;
  name: string;
  slug: string;
  color: string | null;
}

export interface PublicProjectCategory {
  id: string;
  name: string;
  slug: string;
}

export interface PublicProjectImage {
  id: string;
  url: string;
  altText: string | null;
  caption: string | null;
  isCover: boolean;
  displayOrder: number;
}

export interface PublicProjectListItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  role: string | null;
  isFeatured: boolean;
  githubUrl: string | null;
  liveUrl: string | null;
  publishedAt: string | null;
  category: PublicProjectCategory | null;
  technologies: PublicProjectTechnology[];
  coverImage: PublicProjectImage | null;
}

export interface PublicProjectDetail extends PublicProjectListItem {
  description: string;
  problem: string | null;
  solution: string | null;
  features: string[];
  images: PublicProjectImage[];
}

export interface PublicProjectsListResponse {
  items: PublicProjectListItem[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    categories: PublicProjectCategory[];
    technologies: PublicProjectTechnology[];
  };
}

export interface PublicExperience {
  id: string;
  company: string;
  role: string;
  location: string | null;
  employmentType: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
  responsibilities: string[];
  achievements: string[];
  displayOrder: number;
}

export interface PublicEducation {
  id: string;
  institution: string;
  qualification: string;
  fieldOfStudy: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  grade: string | null;
  description: string | null;
  displayOrder: number;
}

export interface PublicCertification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate: string | null;
  credentialId: string | null;
  credentialUrl: string | null;
  fileUrl: string | null;
  displayOrder: number;
}

export interface PublicRecommendation {
  id: string;
  authorName: string;
  authorRole: string | null;
  company: string | null;
  relationship: string | null;
  content: string | null;
  authorUrl: string | null;
  fileUrl: string | null;
  displayOrder: number;
}

export interface PublicBackgroundResponse {
  experiences: PublicExperience[];
  educations: PublicEducation[];
  certifications: PublicCertification[];
  recommendations?: PublicRecommendation[];
}

export interface PublicResume {
  id: string;
  title: string;
  versionLabel: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  downloadCount: number;
  uploadedAt: string;
}

export interface PublicGitHubRepo {
  id: string;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  homepageUrl: string | null;
  language: string | null;
  topics: string[];
  starsCount: number;
  forksCount: number;
  githubUpdatedAt: string | null;
}

export interface FetchProjectsParams {
  search?: string;
  category?: string;
  technology?: string;
  featured?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

function getApiBaseUrl(): string {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
}

async function fetchPublicJson<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      cache: 'no-store',
    });
    if (!response.ok) {
      return null;
    }
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export function fetchPublicProfile(): Promise<PublicProfile | null> {
  return fetchPublicJson<PublicProfile>('/public/profile');
}

export function fetchPublicSkills(): Promise<PublicSkillsResponse | null> {
  return fetchPublicJson<PublicSkillsResponse>('/public/skills');
}

export function fetchPublicProjects(
  params: FetchProjectsParams = {},
): Promise<PublicProjectsListResponse | null> {
  const searchParams = new URLSearchParams();
  if (params.search) searchParams.set('search', params.search);
  if (params.category) searchParams.set('category', params.category);
  if (params.technology) searchParams.set('technology', params.technology);
  if (typeof params.featured === 'boolean') searchParams.set('featured', String(params.featured));
  if (params.sort) searchParams.set('sort', params.sort);
  if (params.page) searchParams.set('page', String(params.page));
  if (params.limit) searchParams.set('limit', String(params.limit));

  const query = searchParams.toString();
  return fetchPublicJson<PublicProjectsListResponse>(`/public/projects${query ? `?${query}` : ''}`);
}

export function fetchPublicProjectBySlug(slug: string): Promise<PublicProjectDetail | null> {
  return fetchPublicJson<PublicProjectDetail>(`/public/projects/${encodeURIComponent(slug)}`);
}

export function fetchPublicBackground(): Promise<PublicBackgroundResponse | null> {
  return fetchPublicJson<PublicBackgroundResponse>('/public/background');
}

export function fetchPublicCv(): Promise<{ resume: PublicResume | null } | null> {
  return fetchPublicJson<{ resume: PublicResume | null }>('/public/cv');
}

export function fetchPublicGitHubRepos(): Promise<PublicGitHubRepo[] | null> {
  return fetchPublicJson<PublicGitHubRepo[]>('/public/github/repositories');
}
