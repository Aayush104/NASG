export enum ContentStatus {
  Draft = 0,
  PendingReview = 1,
  Published = 2,
  Scheduled = 3,
  Archived = 4,
  Deleted = 5,
}

export enum AnnouncementPriority {
  Normal = 0,
  Important = 1,
  Urgent = 2,
}

export enum MembershipStatus {
  Registered = 0,
  ApplicationSubmitted = 1,
  UnderReview = 2,
  Approved = 3,
  Rejected = 4,
  Active = 5,
  PendingRenewal = 6,
  Renewed = 7,
  Suspended = 8,
}

const contentStatusLookup = new Map(
  Object.entries(ContentStatus)
    .filter(([, value]) => typeof value === 'number')
    .map(([key, value]) => [key.toLowerCase(), value as ContentStatus]),
);

export const editorialStatuses = [
  ContentStatus.Draft,
  ContentStatus.Published,
  ContentStatus.Archived,
] as const;

export function parseContentStatus(value: unknown): ContentStatus | undefined {
  if (typeof value === 'number' && editorialStatuses.includes(value as never)) return value as ContentStatus;
  if (typeof value !== 'string') return undefined;
  const parsed = contentStatusLookup.get(value.trim().toLowerCase());
  return parsed !== undefined && editorialStatuses.includes(parsed as never) ? parsed : undefined;
}

export function contentStatusLabel(status: number): string {
  const normalized = status === ContentStatus.PendingReview || status === ContentStatus.Scheduled
    ? ContentStatus.Draft
    : status;
  return ContentStatus[normalized] ?? 'Draft';
}

export function enumLabel<T extends Record<number, string>>(source: T, value: number): string {
  return source[value] ?? String(value);
}

export const draftDatabaseStatuses = [
  ContentStatus.Draft,
  ContentStatus.PendingReview,
  ContentStatus.Scheduled,
];
