import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { checkSection, isSectionKey, sectionDefaults, sectionTemplate, supplementTemplate } from './website-content.js';
import type { SectionKey } from './website-content.js';

@Injectable()
export class WebsiteService {
  constructor(private readonly prisma: PrismaService) {}

  private async sections() {
    const stored = new Map((await this.prisma.websiteSection.findMany()).map(row => [row.Key, row]));
    return Object.keys(sectionDefaults).filter(isSectionKey).map(key => {
      const row = stored.get(key);
      return {
        key, label: sectionDefaults[key].label, category: sectionDefaults[key].category,
        revision: row?.Revision ?? 0, updatedAt: row?.UpdatedAt,
        content: row ? checkSection(key, row.Content, true) : sectionTemplate(key),
      };
    });
  }

  async published() {
    return Object.fromEntries((await this.sections()).map(({ key, content }) => [key, content]));
  }

  async editor() {
    return { sections: await this.sections(), templates: sectionDefaults, supplementTemplate };
  }

  async publish(key: SectionKey, revision: number, input: unknown, username: string) {
    const content = checkSection(key, input);
    const nextRevision = revision + 1;
    const now = new Date();
    await this.prisma.$transaction(async tx => {
      const saved = revision === 0
        ? await tx.websiteSection.createMany({
          data: { Key: key, Content: content, Revision: nextRevision, UpdatedBy: username, UpdatedAt: now },
          skipDuplicates: true,
        })
        : await tx.websiteSection.updateMany({
          where: { Key: key, Revision: revision },
          data: { Content: content, Revision: nextRevision, UpdatedBy: username, UpdatedAt: now },
        });
      if (saved.count !== 1) throw new ConflictException('This section was published elsewhere. Reload the editor before editing again.');
      await tx.activityLogs.create({
        data: {
          Action: 'Publish', Module: 'Website', Description: sectionDefaults[key].label,
          Actor: username, IsDeleted: false, CreatedAt: now, UpdatedAt: now,
        },
      });
    });
    return { content, revision: nextRevision, updatedAt: now };
  }

  async saveEnquiry(data: { firstName: string; lastName: string; email: string; phone?: string; message: string }) {
    await this.prisma.websiteEnquiry.create({
      data: {
        FirstName: data.firstName, LastName: data.lastName, Email: data.email,
        Phone: data.phone ?? '', Message: data.message,
      },
    });
  }

  enquiries() {
    return this.prisma.websiteEnquiry.findMany({ orderBy: { Id: 'desc' }, take: 100 });
  }

  async markRead(id: number) {
    await this.prisma.websiteEnquiry.updateMany({ where: { Id: id, ReadAt: null }, data: { ReadAt: new Date() } });
  }
}
