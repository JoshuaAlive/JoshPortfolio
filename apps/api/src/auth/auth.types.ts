import type { Request } from 'express';

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  name: string;
  lastLoginAt: Date | null;
}

export interface AuthenticatedRequest extends Request {
  admin?: AuthenticatedAdmin;
  cookies: Record<string, string | undefined>;
}
