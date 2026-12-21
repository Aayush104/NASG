import { type ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';
import type { RequestUser } from '../common/request-user.js';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

@Injectable()
export class EditorialRecordsGuard extends JwtAuthGuard {
  override handleRequest<TUser = unknown>(error: unknown, user: RequestUser | undefined, info: unknown, context: ExecutionContext): TUser {
    const actor = super.handleRequest<RequestUser>(error, user, info, context);
    const { method } = context.switchToHttp().getRequest<Request>();
    if (actor.role === 'Admin' || actor.role === 'Editor' ||
        (actor.role === 'Viewer' && (method === 'GET' || method === 'HEAD'))) {
      return actor as TUser;
    }
    throw new ForbiddenException('You do not have permission to perform this action.');
  }
}
