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

function getApiBaseUrl(): string {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
}

async function fetchPublicJson<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      next: { revalidate: 60 },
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
