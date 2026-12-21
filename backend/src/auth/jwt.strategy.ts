import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import type { RequestUser } from '../common/request-user.js';

interface JwtPayload {
  sub: string;
  email?: string;
  unique_name?: string;
  fullName?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_KEY'),
      issuer: config.getOrThrow<string>('JWT_ISSUER'),
      audience: config.getOrThrow<string>('JWT_AUDIENCE'),
    });
  }

  async validate(payload: JwtPayload): Promise<RequestUser> {
    const user = await this.prisma.aspNetUsers.findFirst({
      where: { Id: payload.sub, IsActive: true },
      select: {
        Id: true, UserName: true, Email: true, FullName: true,
        AspNetUserRoles: { select: { AspNetRoles: { select: { Name: true } } } },
      },
    });
    if (!user) throw new UnauthorizedException('Your account is inactive or no longer exists.');
    return {
      sub: user.Id,
      username: user.UserName ?? payload.unique_name ?? '',
      email: user.Email ?? payload.email ?? '',
      role: user.AspNetUserRoles[0]?.AspNetRoles.Name ?? 'Staff',
      fullName: user.FullName,
    };
  }
}
