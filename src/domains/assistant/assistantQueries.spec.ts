import axiosInstance from '@/app/axios.config';
import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { assistantQueries } from './assistantQueries';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));

const mockGet = vi.mocked(axiosInstance.get);
const client = () => new QueryClient();

beforeEach(() => vi.clearAllMocks());

describe('assistantQueries.sessions', () => {
    it('returns normalized summaries', async () => {
        mockGet.mockResolvedValue({ data: { sessions: [{ id: 's1', updated_at: 'u' }] } });
        const sessions = await client().fetchQuery(assistantQueries.sessions());
        expect(sessions).toEqual([{ id: 's1', createdAt: undefined, updatedAt: 'u' }]);
    });

    it('returns an empty list when the response has none', async () => {
        mockGet.mockResolvedValue({ data: {} });
        expect(await client().fetchQuery(assistantQueries.sessions())).toEqual([]);
    });
});

describe('assistantQueries.session', () => {
    it('waits for an id', () => {
        expect(assistantQueries.session(undefined).enabled).toBe(false);
        expect(assistantQueries.session('s1').enabled).toBe(true);
    });

    it('keys each session separately', () => {
        expect(assistantQueries.session('a').queryKey).not.toEqual(assistantQueries.session('b').queryKey);
    });

    it('fetches and normalizes the session', async () => {
        mockGet.mockResolvedValue({ data: { session: { id: 's1', history: [{ id: 'm1', sent_at: 'sent' }] } } });
        const session = await client().fetchQuery(assistantQueries.session('s1'));
        expect(mockGet.mock.calls[0][0]).toMatch(/\/sessions\/s1$/);
        expect(session).toMatchObject({ id: 's1', history: [{ id: 'm1', sentAt: 'sent' }] });
    });

    it('returns null when the response has no session', async () => {
        mockGet.mockResolvedValue({ data: {} });
        expect(await client().fetchQuery(assistantQueries.session('s1'))).toBeNull();
    });
});

describe('assistantQueries.shared', () => {
    it('waits for a token and does not retry a dead link', () => {
        expect(assistantQueries.shared(undefined).enabled).toBe(false);
        expect(assistantQueries.shared('token').retry).toBe(false);
    });

    it('accepts a wrapped or a bare session', async () => {
        mockGet.mockResolvedValueOnce({ data: { session: { id: 'wrapped' } } });
        expect(await client().fetchQuery(assistantQueries.shared('a'))).toMatchObject({ id: 'wrapped' });

        mockGet.mockResolvedValueOnce({ data: { id: 'bare' } });
        expect(await client().fetchQuery(assistantQueries.shared('b'))).toMatchObject({ id: 'bare' });
        expect(mockGet.mock.calls[1][0]).toMatch(/\/shared\/b$/);
    });
});
