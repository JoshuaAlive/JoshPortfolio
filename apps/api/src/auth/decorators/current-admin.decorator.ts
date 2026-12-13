import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthenticatedAdmin, AuthenticatedRequest } from '../auth.types';

export const CurrentAdmin = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedAdmin | undefined => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    return request.admin;
  },
);
