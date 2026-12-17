import { Injectable } from '@nestjs/common';
import { AuditService } from '../../audit/audit.service.js';
import { ContentStatus, contentStatusLabel, draftDatabaseStatuses, parseContentStatus } from '../../common/enums.js';
import { paginate, type PaginationQueryDto } from '../../common/pagination.dto.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { ConferenceDto } from './conference.dto.js';

interface ConferenceRow {
  Id: number; ConferenceName: string; Theme: string; Description: string; ConferenceDate: Date; ConferenceTime: string | null;
  Venue: string; Organizer: string; Speakers: string | null; Image: string | null; BrochureUrl: string | null;
  RegistrationLink: string | null; IsRegistrationOpen: boolean; Status: number; CreatedAt: Date; UpdatedAt: Date; CreatedBy: string | null;
}
const CONFERENCE_COLUMNS = `"Id", "ConferenceName", "Theme", "Description", "ConferenceDate", "ConferenceTime"::text AS "ConferenceTime", "Venue", "Organizer", "Speakers", "Image", "BrochureUrl", "RegistrationLink", "IsRegistrationOpen", "Status", "CreatedAt", "UpdatedAt", "CreatedBy"`;
const CONFERENCE_SELECT = `SELECT ${CONFERENCE_COLUMNS} FROM "Conferences"`;

@Injectable()
export class ConferenceService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  async getAll(query: PaginationQueryDto) {
    const { sql, values } = this.where(query);
    const direction = query.sortDirection === 'desc' ? 'DESC' : 'ASC';
    const sort = query.sortBy?.toLowerCase() === 'name' ? `"ConferenceName" ${direction}`
      : query.sortBy?.toLowerCase() === 'date' ? `"ConferenceDate" ${direction}` : '"ConferenceDate" DESC';
    const [count, records] = await Promise.all([
      this.prisma.query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM "Conferences" ${sql}`, values),
      this.prisma.query<ConferenceRow>(`${CONFERENCE_SELECT} ${sql} ORDER BY ${sort} LIMIT $${values.length + 1} OFFSET $${values.length + 2}`, [...values, query.pageSize, (query.pageNumber - 1) * query.pageSize]),
    ]);
    return paginate(records.rows.map((row) => this.toDto(row)), Number(count.rows[0]?.count ?? 0), query);
  }

  async getById(id: number) { const row = await this.getRecord(id); return row ? this.toDto(row) : null; }

  async create(dto: ConferenceDto, actor?: string) {
    const now = new Date();
    const result = await this.prisma.query<ConferenceRow>(`WITH changed AS (INSERT INTO "Conferences" ("ConferenceName","Theme","Description","ConferenceDate","ConferenceTime","Venue","Organizer","Speakers","Image","BrochureUrl","RegistrationLink","IsRegistrationOpen","Status","CreatedAt","UpdatedAt","IsDeleted","CreatedBy") VALUES ($1,$2,$3,$4,$5::interval,$6,$7,$8,$9,$10,$11,$12,$13,$14,$14,false,$15) RETURNING *) SELECT ${CONFERENCE_COLUMNS} FROM changed`, [
      dto.conferenceName, dto.theme, dto.description, this.dateOnly(dto.conferenceDate), dto.conferenceTime || null,
      dto.venue, dto.organizer, dto.speakers || null, dto.image || null, dto.brochureUrl || null,
      dto.registrationLink || null, dto.isRegistrationOpen, ContentStatus.Draft, now, actor ?? null,
    ]);
    const row = result.rows[0]!;
    await this.audit.log('Created', 'Conference', `Created Conference: ${row.ConferenceName}`, actor);
    return this.toDto(row);
  }

  async update(id: number, dto: ConferenceDto, actor?: string) {
    if (!await this.getRecord(id)) return null;
    const result = await this.prisma.query<ConferenceRow>(`WITH changed AS (UPDATE "Conferences" SET "ConferenceName"=$2,"Theme"=$3,"Description"=$4,"ConferenceDate"=$5,"ConferenceTime"=$6::interval,"Venue"=$7,"Organizer"=$8,"Speakers"=$9,"Image"=$10,"BrochureUrl"=$11,"RegistrationLink"=$12,"IsRegistrationOpen"=$13,"UpdatedAt"=$14,"UpdatedBy"=$15 WHERE "Id"=$1 RETURNING *) SELECT ${CONFERENCE_COLUMNS} FROM changed`, [
      id, dto.conferenceName, dto.theme, dto.description, this.dateOnly(dto.conferenceDate), dto.conferenceTime || null,
      dto.venue, dto.organizer, dto.speakers || null, dto.image || null, dto.brochureUrl || null,
      dto.registrationLink || null, dto.isRegistrationOpen, new Date(), actor ?? null,
    ]);
    const row = result.rows[0]!;
    await this.audit.log('Updated', 'Conference', `Updated Conference: ${row.ConferenceName}`, actor);
    return this.toDto(row);
  }

  async softDelete(id: number, actor?: string) {
    const row = await this.getRecord(id); if (!row) return false; const now = new Date();
    await this.prisma.query('UPDATE "Conferences" SET "IsDeleted"=true,"DeletedAt"=$2,"Status"=$3,"UpdatedAt"=$2,"UpdatedBy"=$4 WHERE "Id"=$1', [id, now, ContentStatus.Deleted, actor ?? null]);
    await this.audit.log('Updated', 'Conference', `Updated Conference: ${row.ConferenceName}`, actor); return true;
  }

  async changeStatus(id: number, status: ContentStatus, actor?: string) {
    const row = await this.getRecord(id); if (!row) return false;
    await this.prisma.query('UPDATE "Conferences" SET "Status"=$2,"UpdatedAt"=$3,"UpdatedBy"=$4 WHERE "Id"=$1', [id, status, new Date(), actor ?? null]);
    await this.audit.log('Updated', 'Conference', `Updated Conference: ${row.ConferenceName}`, actor); return true;
  }

  async toggleRegistration(id: number, isOpen: boolean, actor?: string) {
    const row = await this.getRecord(id); if (!row) return false;
    await this.prisma.query('UPDATE "Conferences" SET "IsRegistrationOpen"=$2,"UpdatedAt"=$3,"UpdatedBy"=$4 WHERE "Id"=$1', [id, isOpen, new Date(), actor ?? null]);
    await this.audit.log('Updated', 'Conference', `Updated Conference: ${row.ConferenceName}`, actor); return true;
  }

  private async getRecord(id: number) { const result = await this.prisma.query<ConferenceRow>(`${CONFERENCE_SELECT} WHERE "Id"=$1 AND "IsDeleted"=false`, [id]); return result.rows[0] ?? null; }
  private dateOnly(value: string) { return new Date(`${value.slice(0, 10)}T00:00:00.000Z`); }
  private where(query: PaginationQueryDto) {
    const clauses = ['"IsDeleted" = false']; const values: unknown[] = [];
    if (query.searchTerm) { values.push(`%${query.searchTerm}%`); clauses.push(`("ConferenceName" LIKE $${values.length} OR "Theme" LIKE $${values.length} OR "Venue" LIKE $${values.length})`); }
    const status = parseContentStatus(query.statusFilter);
    if (status === ContentStatus.Draft) { values.push(draftDatabaseStatuses); clauses.push(`"Status" = ANY($${values.length}::int[])`); }
    else if (status !== undefined) { values.push(status); clauses.push(`"Status" = $${values.length}`); }
    if (query.registrationFilter === 'true' || query.registrationFilter === 'false') { values.push(query.registrationFilter === 'true'); clauses.push(`"IsRegistrationOpen" = $${values.length}`); }
    return { sql: `WHERE ${clauses.join(' AND ')}`, values };
  }
  private toDto(row: ConferenceRow) { return {
    id: row.Id, conferenceName: row.ConferenceName, theme: row.Theme, description: row.Description,
    conferenceDate: row.ConferenceDate, conferenceTime: row.ConferenceTime, venue: row.Venue, organizer: row.Organizer,
    speakers: row.Speakers, image: row.Image, brochureUrl: row.BrochureUrl, registrationLink: row.RegistrationLink,
    isRegistrationOpen: row.IsRegistrationOpen, status: contentStatusLabel(row.Status), statusLabel: contentStatusLabel(row.Status),
    createdAt: row.CreatedAt, updatedAt: row.UpdatedAt, createdBy: row.CreatedBy,
  }; }
}
