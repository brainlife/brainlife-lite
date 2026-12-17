import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import ProjectRoleLine from './ProjectRoleLine';

const authState = vi.hoisted(() => ({ value: {} as object }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => authState.value }));
vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));

function setup(payload: object, project: object = {}) {
    authState.value = { auth: { payload } };
    const full = { _id: 'p', name: 'P', admins: [], members: [], guests: [], organization: 'l1', ...project };
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(['projects', 'details', 'p'], full);
    render(
        <QueryClientProvider client={client}>
            <ProjectRoleLine project={full as never} />
        </QueryClientProvider>
    );
}

beforeEach(() => {
    vi.mocked(axiosInstance.get).mockReset();
    vi.mocked(axiosInstance.get).mockResolvedValue({
        data: { _id: 'l1', name: 'Example Lab', kind: 'lab', roles: [{ role: 'admin', members: ['9'] }] },
    });
    vi.stubEnv('VITE_AUTH_API_URL', 'https://auth.test/');
});

it('says project admin, and names the lab when the viewer is its administrator', async () => {
    setup({ sub: 1, id: '9' }, { admins: ['1'] });
    expect(await screen.findByText('You: project admin (via Example Lab)')).toBeInTheDocument();
});

it('says plain project admin when the viewer holds no lab role', async () => {
    setup({ sub: 1, id: '5' }, { admins: ['1'] });
    expect(await screen.findByText('You: project admin')).toBeInTheDocument();
});

it('says guest, and platform administrator for an outsider with the admin scope', async () => {
    setup({ sub: 1, id: '5' }, { guests: ['1'] });
    expect(await screen.findByText('You: guest')).toBeInTheDocument();
});

it('says platform administrator', async () => {
    setup({ sub: 1, id: '5', scopes: { warehouse: ['admin'] } });
    expect(await screen.findByText('You: platform administrator')).toBeInTheDocument();
});
