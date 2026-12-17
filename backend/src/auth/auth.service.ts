import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuditService } from '../audit/audit.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { verifyAspNetIdentityPassword } from './password-hasher.js';
import type { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
  ) {}

  async login(dto: LoginDto) {
    const normalized = dto.username.trim().toUpperCase();
    const user = await this.prisma.aspNetUsers.findFirst({
      where: {
        OR: [{ NormalizedUserName: normalized }, { NormalizedEmail: normalized }],
      },
      include: { AspNetUserRoles: { include: { AspNetRoles: true } } },
    });
    if (!user?.IsActive || !verifyAspNetIdentityPassword(dto.password, user.PasswordHash)) {
      throw new UnauthorizedException('Invalid username or password.');
    }

    const role = user.AspNetUserRoles[0]?.AspNetRoles.Name ?? 'Staff';
    const expiryMinutes = Number(this.config.get('JWT_EXPIRY_MINUTES') ?? 60);
    const expiresAt = new Date(Date.now() + expiryMinutes * 60_000);
    const token = await this.jwt.signAsync(
      {
        sub: user.Id,
        email: user.Email ?? '',
        unique_name: user.UserName ?? '',
        username: user.UserName ?? '',
        role,
        fullName: user.FullName,
      },
      {
        issuer: this.config.getOrThrow<string>('JWT_ISSUER'),
        audience: this.config.getOrThrow<string>('JWT_AUDIENCE'),
        expiresIn: expiryMinutes * 60,
      },
    );

    await this.prisma.aspNetUsers.update({ where: { Id: user.Id }, data: { LastLoginAt: new Date() } });
    await this.audit.log('Signed in', 'Authentication', `${user.FullName} signed in`, user.UserName ?? 'System');
    return { token, expiresAt, username: user.UserName ?? '', role };
  }
}
