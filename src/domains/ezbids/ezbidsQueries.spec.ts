import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import api from '@/app/axios.config';
import { getFinishedEzbidsSessions } from './ezbidsQueries';

vi.mock('@/app/axios.config', () => ({ default: { post: vi.fn(), get: vi.fn() } }));
beforeEach(() => {
    vi.stubEnv('VITE_EZBIDS_API_URL', '/api/ezbids/');
    vi.stubEnv('VITE_AMARETTI_API_URL', '/api/amaretti/');
    localStorage.setItem('jwt', 'user-jwt');
});
afterEach(() => {
    vi.resetAllMocks();
    vi.unstubAllEnvs();
    localStorage.clear();
});

describe('getFinishedEzbidsSessions', () => {
    it('lists only sessions ezBIDS has finished converting, newest first', async () => {
        vi.mocked(api.get).mockResolvedValueOnce({
            data: [
                { _id: 'a', status: 'finished', finalize_finish_date: '2026-11-01T00:00:00Z' },
                { _id: 'b', status: 'analyzed' },
                { _id: 'c', status: 'finished', finalize_finish_date: '2026-11-20T00:00:00Z' },
            ],
        });
        const sessions = await getFinishedEzbidsSessions();
        expect(api.get).toHaveBeenCalledWith('/api/ezbids/sessions');
        expect(sessions.map((s) => s._id)).toEqual(['c', 'a']);
    });
});
