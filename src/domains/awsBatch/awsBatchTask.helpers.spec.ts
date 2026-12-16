import { describe, expect, it } from 'vitest';
import { formatLogEvents, getCopyFeedback, getJobStatusColor, getLogStatusText } from './awsBatchTask.helpers';

describe('awsBatchTask helpers', () => {
    it('colors job statuses', () => {
        expect(getJobStatusColor('FAILED')).toBe('error');
        expect(getJobStatusColor('SUCCEEDED')).toBe('success');
        expect(getJobStatusColor('RUNNING')).toBe('default');
    });

    it('describes the log phase, with pause taking priority', () => {
        expect(getLogStatusText(true, 'live', true)).toBe('Paused');
        expect(getLogStatusText(false, 'waiting', false)).toBe('Waiting for the job’s log stream…');
        expect(getLogStatusText(false, 'loading', false)).toBe('Loading logs…');
        expect(getLogStatusText(false, 'live', true)).toBe('Live · updates every 5 seconds');
        expect(getLogStatusText(false, 'error', true)).toBe('Log updates stopped');
        expect(getLogStatusText(false, 'done', true)).toBe('Loaded available logs');
        expect(getLogStatusText(false, 'done', false)).toBe('No CloudWatch log output is available for this run.');
    });

    it('formats log events with ISO timestamps', () => {
        expect(formatLogEvents([{ timestamp: 0, message: 'hi' } as never])).toBe('[1970-01-01T00:00:00.000Z] hi');
    });

    it('joins several log events with newlines', () => {
        const events = [
            { timestamp: 0, message: 'a' },
            { timestamp: 1000, message: 'b' },
        ] as never[];
        expect(formatLogEvents(events)).toBe('[1970-01-01T00:00:00.000Z] a\n[1970-01-01T00:00:01.000Z] b');
    });

    it('picks copy feedback for excerpts and loaded logs', () => {
        expect(getCopyFeedback(true, true)).toBe('Log excerpt copied.');
        expect(getCopyFeedback(false, true)).toBe('Loaded logs copied.');
        expect(getCopyFeedback(true, false)).toBe('Copy failed. Use Download log instead.');
        expect(getCopyFeedback(false, false)).toBe('Copy failed. Use Download loaded logs instead.');
    });
});
