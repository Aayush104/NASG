import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';
import { failure } from '../common/api-response.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { blankPage, catalog, lookupPage, validatePageContent, type PageContent } from './content-catalog.js';

@Injectable()
export class WebsiteService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  async list() {
    const rows = await this.prisma.websitePage.findMany({
      select: { Key: true, Revision: true, PublishedRevision: true },
    });
    const records = new Map(rows.map((row) => [row.Key, row]));
    return Object.entries(catalog).map(([key, page]) => ({
      key, label: page.label, path: page.path,
      revision: records.get(key)?.Revision ?? 0,
      publishedRevision: records.get(key)?.PublishedRevision ?? null,
    }));
  }

  async get(key: string) {
    const page = lookupPage(key);
    const row = await this.prisma.websitePage.findUnique({
      where: { Key: key },
      include: { Versions: { select: { Revision: true, CreatedAt: true }, orderBy: { Revision: 'desc' }, take: 20 } },
    });
    return {
      key, ...page, draft: row?.Draft ?? blankPage,
      revision: row?.Revision ?? 0, publishedRevision: row?.PublishedRevision ?? null,
      publishedAt: row?.PublishedAt ?? null,
      history: row?.Versions.map((version) => ({ revision: version.Revision, createdAt: version.CreatedAt })) ?? [],
    };
  }

  async publicPages(key: string) {
    lookupPage(key);
    const pages = await this.prisma.websitePage.findMany({
      where: { Key: { in: [key, 'shared', ...(key === 'notice-detail' ? ['notices'] : [])] }, PublishedRevision: { not: null } },
      select: { Key: true, Published: true },
    });
    return Object.fromEntries(pages.map((row) => [row.Key, row.Published]));
  }

  save(key: string, revision: number, input: unknown, actor: string) {
    return this.saveVersion(key, revision, validatePageContent(key, input), actor, 'Saved draft');
  }

  async restore(key: string, revision: number, fromRevision: number, actor: string) {
    lookupPage(key);
    const previous = await this.prisma.websitePageVersion.findUnique({
      where: { PageKey_Revision: { PageKey: key, Revision: fromRevision } },
    });
    if (!previous) throw new NotFoundException(failure('That page version does not exist.'));
    return this.saveVersion(key, revision, validatePageContent(key, previous.Snapshot), actor, 'Restored draft');
  }

  async publish(key: string, revision: number, actor: string) {
    const page = lookupPage(key);
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.$queryRaw<{ PublishedAt: Date }[]>`
        UPDATE "WebsitePage"
        SET "Published" = "Draft", "PublishedRevision" = "Revision", "PublishedAt" = now()
        WHERE "Key" = ${key} AND "Revision" = ${revision}
          AND "PublishedRevision" IS DISTINCT FROM "Revision"
        RETURNING "PublishedAt"
      `;
      if (updated.length) {
        await this.audit.log('Published', 'Website Pages', `Published ${page.label} v${revision}`, actor, tx);
        return { revision };
      }
      const current = await tx.websitePage.findUnique({
        where: { Key: key }, select: { PublishedRevision: true, Revision: true },
      });
      if (current?.Revision !== revision || current.PublishedRevision !== revision) throw this.conflict();
      return { revision };
    });
  }

  private async saveVersion(key: string, revision: number, content: PageContent, actor: string, action: string) {
    return this.prisma.$transaction(async (tx) => {
      const next = revision + 1;
      const updated = revision === 0
        ? await tx.$executeRaw`
            INSERT INTO "WebsitePage" ("Key", "Draft", "Revision")
            VALUES (${key}, ${JSON.stringify(content)}::jsonb, 1)
            ON CONFLICT ("Key") DO NOTHING
          `
        : (await tx.websitePage.updateMany({
            where: { Key: key, Revision: revision },
            data: { Draft: content, Revision: next, UpdatedAt: new Date() },
          })).count;
      if (!updated) throw this.conflict();
      await tx.websitePageVersion.create({ data: { PageKey: key, Revision: next, Snapshot: content } });
      await this.audit.log(action, 'Website Pages', `${action} of ${catalog[key].label} v${next}`, actor, tx);
      return { revision: next };
    });
  }

  private conflict() {
    return new ConflictException(failure('Someone changed this page. Reload the latest version before continuing.'));
  }
}
