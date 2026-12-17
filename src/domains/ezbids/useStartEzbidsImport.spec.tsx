import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import api from '@/app/axios.config';
import { startEzbidsImport } from './useStartEzbidsImport';

vi.mock('@/app/axios.config', () => ({ default: { post: vi.fn(), get: vi.fn() } }));
beforeEach(() => {
    vi.stubEnv('VITE_AMARETTI_API_URL', '/api/amaretti/');
    localStorage.setItem('jwt', 'user-jwt');
});
afterEach(() => {
    vi.resetAllMocks();
    vi.unstubAllEnvs();
    localStorage.clear();
});

describe('startEzbidsImport', () => {
    const project = { _id: 'project', group_id: 7 };

    it('reuses the group ezbids instance and runs app-bids-import with the user token, as brainlife.io does', async () => {
        vi.mocked(api.get).mockResolvedValueOnce({ data: { instances: [{ _id: 'instance' }] } });
        vi.mocked(api.post).mockResolvedValueOnce({ data: { task: { _id: 'task', status: 'requested' } } });
        const task = await startEzbidsImport(project, 'session');
        expect(task._id).toBe('task');
        expect(api.get).toHaveBeenCalledWith('/api/amaretti/instance', {
            params: { find: JSON.stringify({ name: 'ezbids.7' }) },
        });
        expect(api.post).toHaveBeenCalledTimes(1);
        expect(api.post).toHaveBeenCalledWith('/api/amaretti/task', {
            instance_id: 'instance',
            name: 'bids-import.session',
            service: 'brainlife/app-bids-import',
            config: { project: 'project', sessionid: 'session', jwt: 'user-jwt' },
        });
    });

    it('creates the group ezbids instance when there is none', async () => {
        vi.mocked(api.get).mockResolvedValueOnce({ data: { instances: [] } });
        vi.mocked(api.post)
            .mockResolvedValueOnce({ data: { _id: 'new-instance' } })
            .mockResolvedValueOnce({ data: { task: { _id: 'task' } } });
        await startEzbidsImport(project, 'session');
        expect(api.post).toHaveBeenNthCalledWith(1, '/api/amaretti/instance', { name: 'ezbids.7', group_id: 7 });
        expect(vi.mocked(api.post).mock.calls[1][1]).toMatchObject({ instance_id: 'new-instance' });
    });
});
