import { describe, expect, it } from 'vitest';
import { activeJobCount, hasLiveCounts, queueBarWidths, successRatePercent } from './ResourceQueueMetrics.helpers';

const liveQueue = { queue: 'q', counts: { SUBMITTED: 1, PENDING: 0, RUNNABLE: 4, STARTING: 1, RUNNING: 2 } };

describe('ResourceQueueMetrics helpers', () => {
    it('treats counts as live only when AWS answered for every status', () => {
        expect(hasLiveCounts(liveQueue)).toBe(true);
        expect(hasLiveCounts({ ...liveQueue, live_error: 'AccessDenied' })).toBe(false);
        expect(hasLiveCounts({ queue: 'q', counts: { ...liveQueue.counts, RUNNING: null } })).toBe(false);
        expect(hasLiveCounts(undefined)).toBe(false);
    });

    it('adds up waiting and running jobs, and gives null when the live counts are unavailable', () => {
        expect(activeJobCount(liveQueue)).toBe(8);
        expect(activeJobCount({ ...liveQueue, live_error: 'AccessDenied' })).toBeNull();
    });

    it('gives the 24h success rate with one decimal, and null when nothing finished', () => {
        expect(successRatePercent(2, 1)).toBe('66.7');
        expect(successRatePercent(0, 0)).toBeNull();
        expect(successRatePercent()).toBeNull();
    });

    it('sizes bars against the busiest status, without dividing by zero on an empty queue', () => {
        expect(queueBarWidths(liveQueue)).toEqual({
            SUBMITTED: 25,
            PENDING: 0,
            RUNNABLE: 100,
            STARTING: 25,
            RUNNING: 50,
        });
        expect(
            queueBarWidths({ queue: 'q', counts: { SUBMITTED: 0, PENDING: 0, RUNNABLE: 0, STARTING: 0, RUNNING: 0 } })
        ).toEqual({ SUBMITTED: 0, PENDING: 0, RUNNABLE: 0, STARTING: 0, RUNNING: 0 });
    });
});
