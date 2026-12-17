import { Injectable } from '@nestjs/common';
import { AuditService } from '../../audit/audit.service.js';
import { ContentStatus, contentStatusLabel, draftDatabaseStatuses, parseContentStatus } from '../../common/enums.js';
import { paginate, type PaginationQueryDto } from '../../common/pagination.dto.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { EventDto } from './event.dto.js';

interface EventRow {
  Id: number; EventTitle: string; ShortDescription: string | null; Description: string; EventDate: Date;
  EventTime: string | null; Location: string; Organizer: string; Image: string | null; RegistrationLink: string | null;
  Status: number; CreatedAt: Date; UpdatedAt: Date; CreatedBy: string | null;
}

const EVENT_COLUMNS = `"Id", "EventTitle", "ShortDescription", "Description", "EventDate", "EventTime"::text AS "EventTime", "Location", "Organizer", "Image", "RegistrationLink", "Status", "CreatedAt", "UpdatedAt", "CreatedBy"`;
const EVENT_SELECT = `SELECT ${EVENT_COLUMNS} FROM "Events"`;

@Injectable()
export class EventService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  async getAll(query: PaginationQueryDto) {
    const { sql, values } = this.where(query);
    const direction = query.sortDirection === 'desc' ? 'DESC' : 'ASC';
    const sort = query.sortBy?.toLowerCase() === 'title' ? `"EventTitle" ${direction}`
      : query.sortBy?.toLowerCase() === 'eventdate' ? `"EventDate" ${direction}` : '"EventDate" DESC';
    const offset = (query.pageNumber - 1) * query.pageSize;
    const [count, records] = await Promise.all([
      this.prisma.query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM "Events" ${sql}`, values),
      this.prisma.query<EventRow>(`${EVENT_SELECT} ${sql} ORDER BY ${sort} LIMIT $${values.length + 1} OFFSET $${values.length + 2}`, [...values, query.pageSize, offset]),
    ]);
    return paginate(records.rows.map((record) => this.toDto(record)), Number(count.rows[0]?.count ?? 0), query);
  }

  async upcoming() {
    const result = await this.prisma.query<EventRow>(`${EVENT_SELECT} WHERE "IsDeleted" = false AND "EventDate" >= CURRENT_DATE AND "Status" = $1 ORDER BY "EventDate"`, [ContentStatus.Published]);
    return result.rows.map((row) => this.toDto(row));
  }

  async past() {
    const result = await this.prisma.query<EventRow>(`${EVENT_SELECT} WHERE "IsDeleted" = false AND "EventDate" < CURRENT_DATE AND "Status" = $1 ORDER BY "EventDate" DESC`, [ContentStatus.Published]);
    return result.rows.map((row) => this.toDto(row));
  }

  async getById(id: number) { const record = await this.getRecord(id); return record ? this.toDto(record) : null; }

  async create(dto: EventDto, actor?: string) {
    const now = new Date();
    const result = await this.prisma.query<EventRow>(`WITH changed AS (INSERT INTO "Events" ("EventTitle", "ShortDescription", "Description", "EventDate", "EventTime", "Location", "Organizer", "Image", "RegistrationLink", "Status", "CreatedAt", "UpdatedAt", "IsDeleted", "CreatedBy") VALUES ($1,$2,$3,$4,$5::interval,$6,$7,$8,$9,$10,$11,$11,false,$12) RETURNING *) SELECT ${EVENT_COLUMNS} FROM changed`, [
      dto.eventTitle, dto.shortDescription ?? null, dto.fullContent || dto.description || '', this.dateOnly(dto.eventDate),
      dto.eventTime || null, dto.location, dto.organizer, dto.image || null, dto.registrationLink || null,
      ContentStatus.Draft, now, actor ?? null,
    ]);
    const record = result.rows[0]!;
    await this.audit.log('Created', 'Event', `Created Event: ${record.EventTitle}`, actor);
    return this.toDto(record);
  }

  async update(id: number, dto: EventDto, actor?: string) {
    const existing = await this.getRecord(id); if (!existing) return null;
    const result = await this.prisma.query<EventRow>(`WITH changed AS (UPDATE "Events" SET "EventTitle"=$2,"ShortDescription"=$3,"Description"=$4,"EventDate"=$5,"EventTime"=$6::interval,"Location"=$7,"Organizer"=$8,"Image"=$9,"RegistrationLink"=$10,"UpdatedAt"=$11,"UpdatedBy"=$12 WHERE "Id"=$1 RETURNING *) SELECT ${EVENT_COLUMNS} FROM changed`, [
      id, dto.eventTitle, dto.shortDescription ?? null, dto.fullContent || dto.description || existing.Description,
      this.dateOnly(dto.eventDate), dto.eventTime || null, dto.location, dto.organizer, dto.image || null,
      dto.registrationLink || null, new Date(), actor ?? null,
    ]);
    const record = result.rows[0]!;
    await this.audit.log('Updated', 'Event', `Updated Event: ${record.EventTitle}`, actor);
    return this.toDto(record);
  }

  async softDelete(id: number, actor?: string) {
    const record = await this.getRecord(id); if (!record) return false;
    const now = new Date();
    await this.prisma.query('UPDATE "Events" SET "IsDeleted"=true,"DeletedAt"=$2,"Status"=$3,"UpdatedAt"=$2,"UpdatedBy"=$4 WHERE "Id"=$1', [id, now, ContentStatus.Deleted, actor ?? null]);
    await this.audit.log('Updated', 'Event', `Updated Event: ${record.EventTitle}`, actor);
    return true;
  }

  async changeStatus(id: number, status: ContentStatus, actor?: string) {
    const record = await this.getRecord(id); if (!record) return false;
    await this.prisma.query('UPDATE "Events" SET "Status"=$2,"UpdatedAt"=$3,"UpdatedBy"=$4 WHERE "Id"=$1', [id, status, new Date(), actor ?? null]);
    await this.audit.log('Updated', 'Event', `Updated Event: ${record.EventTitle}`, actor);
    return true;
  }

  private async getRecord(id: number) { const result = await this.prisma.query<EventRow>(`${EVENT_SELECT} WHERE "Id"=$1 AND "IsDeleted"=false`, [id]); return result.rows[0] ?? null; }
  private dateOnly(value: string) { return new Date(`${value.slice(0, 10)}T00:00:00.000Z`); }
  private where(query: PaginationQueryDto) {
    const clauses = ['"IsDeleted" = false']; const values: unknown[] = [];
    if (query.searchTerm) { values.push(`%${query.searchTerm}%`); clauses.push(`("EventTitle" LIKE $${values.length} OR "Location" LIKE $${values.length} OR "Organizer" LIKE $${values.length})`); }
    const status = parseContentStatus(query.statusFilter);
    if (status === ContentStatus.Draft) { values.push(draftDatabaseStatuses); clauses.push(`"Status" = ANY($${values.length}::int[])`); }
    else if (status !== undefined) { values.push(status); clauses.push(`"Status" = $${values.length}`); }
    return { sql: `WHERE ${clauses.join(' AND ')}`, values };
  }
  private toDto(record: EventRow) { return {
    id: record.Id, eventTitle: record.EventTitle, shortDescription: record.ShortDescription,
    fullContent: record.Description, description: record.Description, eventDate: record.EventDate,
    eventTime: record.EventTime, location: record.Location, organizer: record.Organizer, image: record.Image,
    registrationLink: record.RegistrationLink, status: contentStatusLabel(record.Status), statusLabel: contentStatusLabel(record.Status),
    isUpcoming: new Date(record.EventDate).setUTCHours(0, 0, 0, 0) >= new Date().setUTCHours(0, 0, 0, 0),
    createdAt: record.CreatedAt, updatedAt: record.UpdatedAt, createdBy: record.CreatedBy,
  }; }
}
