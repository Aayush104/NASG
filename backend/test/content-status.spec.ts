import { describe, expect, it } from 'vitest';
import { ContentStatus, contentStatusLabel, parseContentStatus } from '../src/common/enums.js';

describe('editorial statuses', () => {
  it.each([
    ['Draft', ContentStatus.Draft],
    ['published', ContentStatus.Published],
    ['ARCHIVED', ContentStatus.Archived],
  ])('accepts supported status %s', (input, expected) => {
    expect(parseContentStatus(input)).toBe(expected);
  });

  it.each(['PendingReview', 'Scheduled', 'Deleted', 'unknown', '', 1, 3, 5])('rejects unsupported status %s', (input) => {
    expect(parseContentStatus(input)).toBeUndefined();
  });

  it('normalizes legacy workflow statuses to Draft for the frontend', () => {
    expect(contentStatusLabel(ContentStatus.PendingReview)).toBe('Draft');
    expect(contentStatusLabel(ContentStatus.Scheduled)).toBe('Draft');
  });
});
