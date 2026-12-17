import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { AspNetRoles, AspNetUsers } from '../generated/prisma/client.js';
import { AuditService } from '../audit/audit.service.js';
import { paginate, paginationArgs, type PaginationQueryDto } from '../common/pagination.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashAspNetIdentityPassword } from '../auth/password-hasher.js';
import type { CreateUserDto, UpdateUserDto } from './user.dto.js';

type UserWithRoles = AspNetUsers & { AspNetUserRoles: Array<{ AspNetRoles: AspNetRoles }> };

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  async all(query: PaginationQueryDto, status?: string) {
    const active = status === 'true' ? true : status === 'false' ? false : undefined;
    const where = {
      ...(query.searchTerm ? { OR: [
        { FullName: { contains: query.searchTerm, mode: 'insensitive' as const } },
        { Email: { contains: query.searchTerm, mode: 'insensitive' as const } },
        { PhoneNumber: { contains: query.searchTerm } },
      ] } : {}),
      ...(active !== undefined ? { IsActive: active } : {}),
    };
    const orderBy = query.sortDirection === 'asc' ? { FullName: 'asc' as const } : { CreatedAt: 'desc' as const };
    const [total, records] = await this.prisma.$transaction([
      this.prisma.aspNetUsers.count({ where }),
      this.prisma.aspNetUsers.findMany({ where, include: { AspNetUserRoles: { include: { AspNetRoles: true } } }, orderBy, ...paginationArgs(query) }),
    ]);
    return paginate(records.map((record) => this.toDto(record)), total, query);
  }

  async roles() { return (await this.prisma.aspNetRoles.findMany({ where: { Name: { not: null } }, orderBy: { Name: 'asc' }, select: { Name: true } })).map((role) => role.Name!); }
  async byId(id: string) { const record = await this.userRecord(id); return record ? this.toDto(record) : null; }
  async roleExists(name: string) { return this.prisma.aspNetRoles.findFirst({ where: { NormalizedName: name.toUpperCase() } }); }

  async create(dto: CreateUserDto, actor?: string) {
    const role = await this.roleExists(dto.role); if (!role) return null;
    const id = randomUUID(); const now = new Date(); const email = dto.email.trim();
    const record = await this.prisma.aspNetUsers.create({ data: {
      Id: id, FullName: dto.fullName.trim(), IsActive: dto.isActive, UserName: email, NormalizedUserName: email.toUpperCase(),
      Email: email, NormalizedEmail: email.toUpperCase(), EmailConfirmed: true, PasswordHash: hashAspNetIdentityPassword(dto.password),
      SecurityStamp: randomUUID(), ConcurrencyStamp: randomUUID(), PhoneNumber: dto.phoneNumber?.trim() || null,
      PhoneNumberConfirmed: false, TwoFactorEnabled: false, LockoutEnd: null, LockoutEnabled: true, AccessFailedCount: 0,
      Address: dto.address?.trim() || null, CreatedAt: now,
      AspNetUserRoles: { create: { RoleId: role.Id } },
    }, include: { AspNetUserRoles: { include: { AspNetRoles: true } } } });
    await this.audit.log('Created', 'Users', `Created user: ${record.FullName}`, actor); return this.toDto(record);
  }

  async update(id: string, dto: UpdateUserDto, actor?: string) {
    const existing = await this.userRecord(id); const role = await this.roleExists(dto.role); if (!existing || !role) return null;
    const email = dto.email.trim();
    await this.prisma.$transaction(async (tx) => {
      await tx.aspNetUsers.update({ where: { Id: id }, data: { FullName: dto.fullName.trim(), Email: email, UserName: email, NormalizedEmail: email.toUpperCase(), NormalizedUserName: email.toUpperCase(), PhoneNumber: dto.phoneNumber?.trim() || null, Address: dto.address?.trim() || null, IsActive: dto.isActive, ConcurrencyStamp: randomUUID() } });
      await tx.aspNetUserRoles.deleteMany({ where: { UserId: id } });
      await tx.aspNetUserRoles.create({ data: { UserId: id, RoleId: role.Id } });
    });
    const record = await this.userRecord(id); await this.audit.log('Updated', 'Users', `Updated user: ${dto.fullName.trim()}`, actor); return record ? this.toDto(record) : null;
  }

  async changeStatus(id: string, active: boolean, actor?: string) {
    const existing = await this.userRecord(id); if (!existing) return false;
    await this.prisma.aspNetUsers.update({ where: { Id: id }, data: { IsActive: active, ConcurrencyStamp: randomUUID() } });
    await this.audit.log(active ? 'Activated' : 'Deactivated', 'Users', `${active ? 'Activated' : 'Deactivated'} user: ${existing.FullName}`, actor); return true;
  }

  private userRecord(id: string) { return this.prisma.aspNetUsers.findFirst({ where: { Id: id }, include: { AspNetUserRoles: { include: { AspNetRoles: true } } } }); }
  private toDto(record: UserWithRoles) { return { id: record.Id, fullName: record.FullName, email: record.Email ?? '', phoneNumber: record.PhoneNumber, address: record.Address, role: record.AspNetUserRoles[0]?.AspNetRoles.Name ?? 'User', isActive: record.IsActive, createdAt: record.CreatedAt }; }
}
