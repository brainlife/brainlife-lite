import { describe, expect, it } from 'vitest';
import { cardMode, canDecide, statusChip, summaryText, visitTypeRows } from './CardProtocolCompliance.helpers';

describe('CardProtocolCompliance helpers', () => {
    it('maps each status to a chip', () => {
        expect(statusChip('passed')).toEqual({ label: 'Passed', color: 'success' });
        expect(statusChip('flagged')).toEqual({ label: 'Flagged', color: 'warning' });
        expect(statusChip('accepted')).toEqual({ label: 'Accepted', color: 'info' });
        expect(statusChip('rejected')).toEqual({ label: 'Rejected', color: 'error' });
    });

    it('summarises counts', () => {
        expect(summaryText({ acquisitions: 3, passed: 1, failed: 1, warnings: 1 })).toBe(
            '3 acquisitions · 1 failed · 1 with warnings'
        );
        expect(summaryText({ acquisitions: 1, passed: 1, failed: 0, warnings: 0 })).toBe('1 acquisition');
    });

    it('chooses the card mode', () => {
        const none = { isAdmin: false, isMember: false, isGuest: false };
        expect(cardMode({ ...none, hasProtocols: true })).toBe('hidden');
        expect(cardMode({ ...none, isAdmin: true, hasProtocols: false })).toBe('no-protocol-admin');
        expect(cardMode({ ...none, isGuest: true, hasProtocols: false })).toBe('no-protocol');
        expect(cardMode({ ...none, isMember: true, hasProtocols: true })).toBe('full');
    });

    it('lists visit types in project order, a removed protocol as (removed protocol)', () => {
        const rows = visitTypeRows(
            [
                { label: 'Baseline', protocol: 'a', version: 2 },
                { label: 'Follow-up', protocol: 'gone', version: 1 },
            ],
            { a: 'Prisma' }
        );
        expect(rows).toEqual([
            { label: 'Baseline', protocolId: 'a', name: 'Prisma', version: 2 },
            { label: 'Follow-up', protocolId: 'gone', name: '(removed protocol)', version: 1 },
        ]);
    });

    it('lets members but not guests decide a flagged report', () => {
        const flagged = { posted_status: 'flagged' as const };
        expect(canDecide({ isAdmin: false, isMember: true }, flagged)).toBe(true);
        expect(canDecide({ isAdmin: true, isMember: false }, flagged)).toBe(true);
        expect(canDecide({ isAdmin: false, isMember: false }, flagged)).toBe(false);
        expect(canDecide({ isAdmin: true, isMember: true }, { posted_status: 'passed' })).toBe(false);
    });
});
