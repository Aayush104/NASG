import { Injectable } from '@nestjs/common';
import type { MembershipTypes, Members } from '../generated/prisma/client.js';
import { AuditService } from '../audit/audit.service.js';
import { MembershipStatus } from '../common/enums.js';
import { paginate, paginationArgs, type PaginationQueryDto } from '../common/pagination.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { MemberApplicationDto, MemberDto, MembershipTypeDto, ReviewMemberDto } from './membership.dto.js';

const SELECTABLE_TYPES = ['Lifetime Member', 'Associate Member'];
type MemberWithType = Members & { MembershipTypes: MembershipTypes };

@Injectable()
export class MembershipService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  async types() {
    const records = await this.prisma.membershipTypes.findMany({ where: { IsDeleted: false, IsActive: true, TypeName: { in: SELECTABLE_TYPES } }, include: { _count: { select: { Members: { where: { IsDeleted: false } } } } }, orderBy: { TypeName: 'asc' } });
    return records.map((record) => this.typeDto(record, record._count.Members));
  }

  async typeById(id: number) {
    const record = await this.prisma.membershipTypes.findFirst({ where: { Id: id, IsDeleted: false }, include: { _count: { select: { Members: { where: { IsDeleted: false } } } } } });
    return record ? this.typeDto(record, record._count.Members) : null;
  }

  async createType(dto: MembershipTypeDto, actor?: string) {
    const now = new Date();
    const record = await this.prisma.membershipTypes.create({ data: { TypeName: dto.typeName, Description: dto.description ?? null, AnnualFee: dto.annualFee ?? null, IsActive: dto.isActive, CreatedAt: now, UpdatedAt: now, IsDeleted: false, CreatedBy: actor ?? null } });
    await this.audit.log('Created', 'MembershipType', `Created MembershipType: ${record.TypeName}`, actor);
    return this.typeDto(record, 0);
  }

  async updateType(id: number, dto: MembershipTypeDto, actor?: string) {
    if (!await this.prisma.membershipTypes.findFirst({ where: { Id: id, IsDeleted: false } })) return null;
    const record = await this.prisma.membershipTypes.update({ where: { Id: id }, data: { TypeName: dto.typeName, Description: dto.description ?? null, AnnualFee: dto.annualFee ?? null, IsActive: dto.isActive, UpdatedAt: new Date(), UpdatedBy: actor ?? null } });
    await this.audit.log('Updated', 'MembershipType', `Updated MembershipType: ${record.TypeName}`, actor);
    const memberCount = await this.prisma.members.count({ where: { MembershipTypeId: id, IsDeleted: false } });
    return this.typeDto(record, memberCount);
  }

  async deleteType(id: number, actor?: string) {
    const record = await this.prisma.membershipTypes.findFirst({ where: { Id: id, IsDeleted: false } }); if (!record) return false;
    const now = new Date(); await this.prisma.membershipTypes.update({ where: { Id: id }, data: { IsDeleted: true, DeletedAt: now, UpdatedAt: now, UpdatedBy: actor ?? null } });
    await this.audit.log('Updated', 'MembershipType', `Updated MembershipType: ${record.TypeName}`, actor); return true;
  }

  async isSelectableType(id: number) { return Boolean(await this.prisma.membershipTypes.findFirst({ where: { Id: id, IsDeleted: false, IsActive: true, TypeName: { in: SELECTABLE_TYPES } } })); }

  async members(query: PaginationQueryDto) {
    const parsedStatus = query.statusFilter && MembershipStatus[query.statusFilter as keyof typeof MembershipStatus];
    const status = typeof parsedStatus === 'number' ? parsedStatus : undefined;
    const category = Number(query.categoryFilter);
    const where = {
      IsDeleted: false,
      ...(query.searchTerm ? { OR: [{ FullName: { contains: query.searchTerm } }, { Email: { contains: query.searchTerm } }, { MemberNumber: { contains: query.searchTerm } }] } : {}),
      ...(status !== undefined ? { Status: status } : {}),
      ...(Number.isInteger(category) && category > 0 ? { MembershipTypeId: category } : {}),
    };
    const direction = query.sortDirection;
    const orderBy = query.sortBy?.toLowerCase() === 'name' ? { FullName: direction }
      : query.sortBy?.toLowerCase() === 'email' ? { Email: direction }
      : { CreatedAt: 'desc' as const };
    const [total, records] = await this.prisma.$transaction([
      this.prisma.members.count({ where }),
      this.prisma.members.findMany({ where, include: { MembershipTypes: true }, orderBy, ...paginationArgs(query) }),
    ]);
    return paginate(records.map((record) => this.memberDto(record)), total, query);
  }

  async memberById(id: number) { const record = await this.memberRecord(id); return record ? this.memberDto(record) : null; }

  async register(dto: MemberDto, actor?: string) {
    const now = new Date(); const names = this.names(dto);
    const record = await this.prisma.members.create({ data: {
      ...names, Email: dto.email, Phone: dto.phone ?? null, Address: dto.address ?? null,
      MembershipTypeId: dto.membershipTypeId, DocumentUrl: dto.documentUrl ?? null, PaymentVoucherUrl: dto.paymentVoucherUrl,
      ApplicationDate: dto.applicationDate ? new Date(dto.applicationDate) : now, ApplicationDataJson: JSON.stringify(dto.application),
      Status: MembershipStatus.ApplicationSubmitted, CreatedAt: now, UpdatedAt: now, IsDeleted: false, CreatedBy: actor ?? null,
    }, include: { MembershipTypes: true } });
    await this.audit.log('Created', 'Member', `Created Member: ${record.FullName}`, actor); return this.memberDto(record);
  }

  async updateMember(id: number, dto: MemberDto, actor?: string) {
    if (!await this.memberRecord(id)) return null;
    const record = await this.prisma.members.update({ where: { Id: id }, data: {
      ...this.names(dto), Email: dto.email, Phone: dto.phone ?? null, Address: dto.address ?? null,
      MembershipTypeId: dto.membershipTypeId, DocumentUrl: dto.documentUrl ?? null, PaymentVoucherUrl: dto.paymentVoucherUrl,
      ...(dto.applicationDate ? { ApplicationDate: new Date(dto.applicationDate) } : {}), ApplicationDataJson: JSON.stringify(dto.application),
      UpdatedAt: new Date(), UpdatedBy: actor ?? null,
    }, include: { MembershipTypes: true } });
    await this.audit.log('Updated', 'Member', `Updated Member: ${record.FullName}`, actor); return this.memberDto(record);
  }

  async deleteMember(id: number, actor?: string) { const record = await this.memberRecord(id); if (!record) return false; const now = new Date(); await this.prisma.members.update({ where: { Id: id }, data: { IsDeleted: true, DeletedAt: now, UpdatedAt: now, UpdatedBy: actor ?? null } }); await this.audit.log('Updated', 'Member', `Updated Member: ${record.FullName}`, actor); return true; }
  async submit(id: number, actor?: string) { return this.workflow(id, { Status: MembershipStatus.ApplicationSubmitted, ApplicationDate: new Date() }, actor, 'Application submitted.'); }
  async activate(id: number, actor?: string) { const start = new Date(); const end = new Date(start); end.setUTCFullYear(end.getUTCFullYear() + 1); return this.workflow(id, { Status: MembershipStatus.Active, MembershipStartDate: start, MembershipEndDate: end }, actor, 'Membership activated.'); }
  async renew(id: number, endDate: Date, actor?: string) { return this.workflow(id, { Status: MembershipStatus.Renewed, MembershipEndDate: endDate }, actor, 'Membership renewed.'); }
  async suspend(id: number, actor?: string) { return this.workflow(id, { Status: MembershipStatus.Suspended }, actor, 'Member suspended.'); }

  async review(id: number, dto: ReviewMemberDto, actor?: string) {
    const record = await this.memberRecord(id); if (!record) return null;
    const data = dto.isApproved ? { Status: MembershipStatus.Approved, ApprovalDate: new Date(), ReviewedBy: dto.reviewedBy || actor || '', MemberNumber: `MBR-${this.dateStamp()}-${String(id).padStart(4, '0')}`, RejectionReason: null }
      : { Status: MembershipStatus.Rejected, RejectionReason: dto.rejectionReason ?? null, ReviewedBy: dto.reviewedBy || actor || '' };
    const updated = await this.prisma.members.update({ where: { Id: id }, data: { ...data, UpdatedAt: new Date(), UpdatedBy: actor ?? null }, include: { MembershipTypes: true } });
    await this.audit.log('Updated', 'Member', `Updated Member: ${updated.FullName}`, actor); return this.memberDto(updated);
  }

  private async workflow(id: number, data: Record<string, unknown>, actor?: string, _message?: string) { const record = await this.memberRecord(id); if (!record) return null; const updated = await this.prisma.members.update({ where: { Id: id }, data: { ...data, UpdatedAt: new Date(), UpdatedBy: actor ?? null }, include: { MembershipTypes: true } }); await this.audit.log('Updated', 'Member', `Updated Member: ${updated.FullName}`, actor); return this.memberDto(updated); }
  private memberRecord(id: number) { return this.prisma.members.findFirst({ where: { Id: id, IsDeleted: false }, include: { MembershipTypes: true } }); }
  private names(dto: MemberDto) { const first = dto.firstName.trim(); const middle = dto.middleName?.trim() || null; const last = dto.lastName.trim(); return { FirstName: first, MiddleName: middle, LastName: last, FullName: [first, middle, last].filter(Boolean).join(' ') }; }
  private dateStamp() { const now = new Date(); return `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}${String(now.getUTCDate()).padStart(2, '0')}`; }
  private typeDto(record: MembershipTypes, memberCount: number) { return { id: record.Id, typeName: record.TypeName, description: record.Description, annualFee: record.AnnualFee === null ? null : Number(record.AnnualFee), isActive: record.IsActive, memberCount, createdAt: record.CreatedAt }; }
  private memberDto(record: MemberWithType) { const application = this.parseApplication(record.ApplicationDataJson); return {
    id: record.Id, fullName: record.FullName, firstName: record.FirstName, middleName: record.MiddleName, lastName: record.LastName,
    email: record.Email, phone: record.Phone, address: record.Address, membershipTypeId: record.MembershipTypeId,
    membershipTypeName: record.MembershipTypes.TypeName, status: MembershipStatus[record.Status], statusLabel: MembershipStatus[record.Status],
    memberNumber: record.MemberNumber, applicationDate: record.ApplicationDate, approvalDate: record.ApprovalDate,
    membershipStartDate: record.MembershipStartDate, membershipEndDate: record.MembershipEndDate, rejectionReason: record.RejectionReason,
    documentUrl: record.DocumentUrl, paymentVoucherUrl: record.PaymentVoucherUrl, reviewedBy: record.ReviewedBy,
    application, createdAt: record.CreatedAt, updatedAt: record.UpdatedAt,
  }; }
  private parseApplication(value: string | null): MemberApplicationDto | Record<string, never> {
    if (!value) return {};
    try { return JSON.parse(value) as MemberApplicationDto; }
    catch { return {}; }
  }
}
