import axiosInstance from '@/app/axios.config';
import { afterEach, expect, it, vi } from 'vitest';
import { fetchUserJwt } from './userJwt';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
afterEach(() => vi.resetAllMocks());

it('asks the auth service for a JWT with its default lifetime', async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({ data: { jwt: 'token' } });
    await expect(fetchUserJwt(42)).resolves.toBe('token');
    expect(axiosInstance.get).toHaveBeenCalledWith(expect.stringMatching(/jwt\/42$/));
});

it('passes an encoded time-to-live when one is given', async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({ data: { jwt: 'token' } });
    await fetchUserJwt(42, '7 d');
    expect(axiosInstance.get).toHaveBeenCalledWith(expect.stringMatching(/jwt\/42\?ttl=7%20d$/));
});
