import { Injectable } from '@nestjs/common';
import { ContentStatus, MembershipStatus } from '../common/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';

interface Snapshot { contentType: string; status: number; createdAt: Date }
interface UpcomingEventRow { Id: number; EventTitle: string; EventDate: Date; EventTime: string | null; Location: string }

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async get() {
    const now = new Date();
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const activityStart = new Date(today); activityStart.setUTCDate(activityStart.getUTCDate() - 29);
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const selectors = { where: { IsDeleted: false }, select: { Status: true, CreatedAt: true } } as const;
    const [news, blogs, events, announcements, conferences, albums, pendingMembers, activeMembers, upcomingCount, upcoming, applications, recentActivity] = await Promise.all([
      this.prisma.news.findMany(selectors), this.prisma.blogs.findMany(selectors), this.prisma.events.findMany(selectors),
      this.prisma.announcements.findMany(selectors), this.prisma.conferences.findMany(selectors), this.prisma.galleryAlbums.findMany(selectors),
      this.prisma.members.count({ where: { IsDeleted: false, Status: { in: [MembershipStatus.ApplicationSubmitted, MembershipStatus.UnderReview] } } }),
      this.prisma.members.count({ where: { IsDeleted: false, Status: { in: [MembershipStatus.Active, MembershipStatus.Renewed] } } }),
      this.prisma.events.count({ where: { IsDeleted: false, EventDate: { gte: today }, Status: ContentStatus.Published } }),
      this.prisma.query<UpcomingEventRow>('SELECT "Id","EventTitle","EventDate","EventTime"::text AS "EventTime","Location" FROM "Events" WHERE "IsDeleted"=false AND "EventDate">=$1 AND "Status"=$2 ORDER BY "EventDate" LIMIT 5', [today, ContentStatus.Published]),
      this.prisma.members.findMany({ where: { IsDeleted: false, Status: { in: [MembershipStatus.ApplicationSubmitted, MembershipStatus.UnderReview] } }, include: { MembershipTypes: true }, orderBy: [{ ApplicationDate: 'desc' }, { CreatedAt: 'desc' }], take: 5 }),
      this.prisma.activityLogs.findMany({ where: { IsDeleted: false }, orderBy: { CreatedAt: 'desc' }, take: 5 }),
    ]);

    const content: Snapshot[] = [
      ...news.map((x) => ({ contentType: 'News', status: x.Status, createdAt: x.CreatedAt })),
      ...blogs.map((x) => ({ contentType: 'Blogs', status: x.Status, createdAt: x.CreatedAt })),
      ...events.map((x) => ({ contentType: 'Events', status: x.Status, createdAt: x.CreatedAt })),
      ...announcements.map((x) => ({ contentType: 'Announcements', status: x.Status, createdAt: x.CreatedAt })),
      ...conferences.map((x) => ({ contentType: 'Conferences', status: x.Status, createdAt: x.CreatedAt })),
      ...albums.map((x) => ({ contentType: 'Albums', status: x.Status, createdAt: x.CreatedAt })),
    ];
    const isDraft = (status: number) => [ContentStatus.Draft, ContentStatus.PendingReview, ContentStatus.Scheduled].includes(status);
    const publishedContent = content.filter((x) => x.status === ContentStatus.Published).length;
    const draftContent = content.filter((x) => isDraft(x.status)).length;
    const archivedContent = content.filter((x) => x.status === ContentStatus.Archived).length;
    const types = ['News', 'Blogs', 'Events', 'Announcements', 'Conferences', 'Albums'];
    const contentActivity = types.flatMap((contentType) => Array.from({ length: 30 }, (_, offset) => {
      const date = new Date(activityStart); date.setUTCDate(date.getUTCDate() + offset);
      const end = new Date(date); end.setUTCDate(end.getUTCDate() + 1);
      const daily = content.filter((x) => x.contentType === contentType && x.createdAt >= date && x.createdAt < end);
      return { date, contentType, published: daily.filter((x) => x.status === ContentStatus.Published).length, draft: daily.filter((x) => isDraft(x.status)).length };
    }));
    const needsAttention = [] as Array<{ label: string; detail: string; count: number; route: string }>;
    if (pendingMembers > 0) needsAttention.push({ label: 'Applications waiting for review', detail: 'Review pending membership applications', count: pendingMembers, route: '/membership' });
    if (draftContent > 0) needsAttention.push({ label: 'Draft content', detail: 'Items are waiting to be completed', count: draftContent, route: '/news' });
    if (archivedContent > 0) needsAttention.push({ label: 'Archived content', detail: 'Review items kept outside the live website', count: archivedContent, route: '/news' });
    return {
      totalBlogs: blogs.length, totalNews: news.length, publishedContent, draftContent, archivedContent,
      publishedThisMonth: content.filter((x) => x.status === ContentStatus.Published && x.createdAt >= monthStart).length,
      draftThisMonth: content.filter((x) => isDraft(x.status) && x.createdAt >= monthStart).length,
      activeMembers, upcomingEventsCount: upcomingCount,
      contentPipeline: { published: publishedContent, draft: draftContent, archived: archivedContent }, contentActivity,
      upcomingEvents: upcoming.rows.map((x) => ({ id: x.Id, title: x.EventTitle, eventDate: x.EventDate, eventTime: x.EventTime, location: x.Location })),
      membershipApplications: applications.map((x) => ({ id: x.Id, fullName: x.FullName, membershipType: x.MembershipTypes.TypeName, status: MembershipStatus[x.Status], applicationDate: x.ApplicationDate })),
      needsAttention: needsAttention.slice(0, 5),
      recentActivity: recentActivity.map((x) => ({ id: x.Id, action: x.Action, module: x.Module, description: x.Description, actor: x.Actor, createdAt: x.CreatedAt })),
    };
  }
}
