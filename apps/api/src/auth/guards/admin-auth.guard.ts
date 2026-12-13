import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';
import { AuthenticatedRequest } from '../auth.types';

@Injectable()
export class AdminAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const cookieName = this.authService.getSessionCookieName();
    const rawToken = request.cookies?.[cookieName];

    if (!rawToken) {
      throw new UnauthorizedException('Authentication required');
    }

    const admin = await this.authService.validateSession(rawToken);
    if (!admin) {
      throw new UnauthorizedException('Invalid or expired session');
    }

    request.admin = admin;
    return true;
  }
}
