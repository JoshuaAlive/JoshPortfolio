import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';
import { AdminAuthGuard } from './admin-auth.guard';

describe('AdminAuthGuard', () => {
  const createContext = (cookies: Record<string, string | undefined>): {
    ctx: ExecutionContext;
    request: Record<string, unknown>;
  } => {
    const request: Record<string, unknown> = { cookies };
    const ctx = {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as unknown as ExecutionContext;

    return { ctx, request };
  };

  it('throws UnauthorizedException when session cookie is missing', async () => {
    const authService = {
      getSessionCookieName: jest.fn().mockReturnValue('josh_admin_session'),
      validateSession: jest.fn(),
    } as unknown as AuthService;

    const guard = new AdminAuthGuard(authService);
    const { ctx } = createContext({});

    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('attaches admin to request when session is valid', async () => {
    const admin = {
      id: 'admin-1',
      email: 'admin@joshportfolio.local',
      name: 'Joshua',
      lastLoginAt: null,
    };

    const authService = {
      getSessionCookieName: jest.fn().mockReturnValue('josh_admin_session'),
      validateSession: jest.fn().mockResolvedValue(admin),
    } as unknown as AuthService;

    const guard = new AdminAuthGuard(authService);
    const { ctx, request } = createContext({ josh_admin_session: 'valid-token' });

    const allowed = await guard.canActivate(ctx);
    expect(allowed).toBe(true);
    expect(request.admin).toEqual(admin);
  });
});
