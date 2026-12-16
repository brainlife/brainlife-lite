import { describe, expect, it } from 'vitest';
import { timeAgo } from './timeAgo';

describe('timeAgo', () => {
    const now = new Date('2026-11-24T12:00:00Z').valueOf();
    it('says just now, hours, then days', () => {
        expect(timeAgo('2026-11-24T11:45:00Z', now)).toBe('just now');
        expect(timeAgo('2026-11-24T07:00:00Z', now)).toBe('5 h ago');
        expect(timeAgo('2026-11-23T12:00:00Z', now)).toBe('1 day ago');
        expect(timeAgo('2026-11-21T12:00:00Z', now)).toBe('3 days ago');
    });
});
