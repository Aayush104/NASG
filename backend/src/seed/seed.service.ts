import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashAspNetIdentityPassword } from '../auth/password-hasher.js';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);
  constructor(private readonly prisma: PrismaService, private readonly config: ConfigService) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seedMembershipTypes();
    const roles = await this.seedRoles();
    await this.seedAdmin(roles.Admin);
  }

  private async seedMembershipTypes() {
    const types = [
      { name: 'Lifetime Member', description: 'Permanent lifetime membership with full member privileges.' },
      { name: 'Associate Member', description: 'Associate membership for eligible professionals and affiliates.' },
    ];
    for (const type of types) {
      const exists = await this.prisma.membershipTypes.findFirst({ where: { TypeName: type.name } });
      if (exists) continue;
      const now = new Date();
      await this.prisma.membershipTypes.create({ data: { TypeName: type.name, Description: type.description, AnnualFee: null, IsActive: true, CreatedAt: now, UpdatedAt: now, IsDeleted: false } });
    }
  }

  private async seedRoles() {
    const result: Record<string, string> = {};
    for (const name of ['Admin', 'Editor', 'Viewer']) {
      let role = await this.prisma.aspNetRoles.findFirst({ where: { NormalizedName: name.toUpperCase() } });
      role ??= await this.prisma.aspNetRoles.create({ data: { Id: randomUUID(), Name: name, NormalizedName: name.toUpperCase(), ConcurrencyStamp: randomUUID() } });
      result[name] = role.Id;
    }
    return result as { Admin: string; Editor: string; Viewer: string };
  }

  private async seedAdmin(adminRoleId: string) {
    const existing = await this.prisma.aspNetUsers.findFirst({ where: { NormalizedUserName: 'ADMIN' } });
    if (existing) return;
    const id = randomUUID();
    await this.prisma.aspNetUsers.create({ data: {
      Id: id, FullName: 'System Administrator', IsActive: true, LastLoginAt: null,
      UserName: 'admin', NormalizedUserName: 'ADMIN', Email: 'admin@crm.com', NormalizedEmail: 'ADMIN@CRM.COM',
      EmailConfirmed: true, PasswordHash: hashAspNetIdentityPassword(this.config.getOrThrow<string>('INITIAL_ADMIN_PASSWORD')), SecurityStamp: randomUUID(), ConcurrencyStamp: randomUUID(),
      PhoneNumber: null, PhoneNumberConfirmed: false, TwoFactorEnabled: false, LockoutEnd: null, LockoutEnabled: true,
      AccessFailedCount: 0, Address: null, CreatedAt: new Date(), AspNetUserRoles: { create: { RoleId: adminRoleId } },
    } });
    this.logger.log('Created the initial administrator account.');
  }
}
