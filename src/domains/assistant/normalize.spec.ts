import { describe, expect, it } from 'vitest';
import { normalizeMessage, normalizeSession, normalizeSessionSummary } from './normalize';

describe('normalizeMessage', () => {
    it('renames sent_at to sentAt', () => {
        const message = normalizeMessage({ id: 'm1', sent_at: '2026-01-01' });
        expect(message).toEqual({ id: 'm1', sentAt: '2026-01-01' });
    });

    it('prefers an existing sentAt', () => {
        expect(normalizeMessage({ sentAt: 'camel', sent_at: 'snake' }).sentAt).toBe('camel');
    });

    it('tolerates a missing message', () => {
        expect(normalizeMessage(undefined)).toEqual({ sentAt: undefined });
    });
});

describe('normalizeSessionSummary', () => {
    it('renames the timestamps', () => {
        expect(normalizeSessionSummary({ id: 's1', created_at: 'c', updated_at: 'u' })).toEqual({
            id: 's1',
            createdAt: 'c',
            updatedAt: 'u',
        });
    });
});

describe('normalizeSession', () => {
    it('normalizes the session and every message in its history', () => {
        const session = normalizeSession({ id: 's1', created_at: 'c', history: [{ id: 'm1', sent_at: 'sent' }] });
        expect(session.createdAt).toBe('c');
        expect(session.history).toEqual([{ id: 'm1', sentAt: 'sent' }]);
    });

    it('leaves a session without history alone', () => {
        expect(normalizeSession({ id: 's1' }).history).toBeUndefined();
    });
});
