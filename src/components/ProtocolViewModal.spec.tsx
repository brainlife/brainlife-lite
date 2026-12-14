import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import ProtocolViewModal from './ProtocolViewModal';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/components/DicompareEmbed', () => ({ DicompareEmbed: () => <div>view</div> }));

function setup(
    props: Partial<React.ComponentProps<typeof ProtocolViewModal>>,
    canEdit: boolean,
    owner: object = { kind: 'organization', id: 'o1' }
) {
    vi.mocked(axiosInstance.get).mockResolvedValue({
        data: {
            _id: 'p1',
            name: 'Prisma',
            owner,
            can_edit: canEdit,
            based_on: null,
            version: { version: 2, schema: {} },
        },
    });
    render(
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
            <MemoryRouter>
                <ProtocolViewModal protocolId="p1" open onClose={vi.fn()} {...props} />
            </MemoryRouter>
        </QueryClientProvider>
    );
}

beforeEach(() => {
    vi.mocked(axiosInstance.get).mockReset();
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
});

it('offers Edit, to the organization edit page, only to editors', async () => {
    setup({}, true);
    expect(await screen.findByRole('link', { name: 'Edit' })).toHaveAttribute('href', '/organizations/o1/protocols/p1');
});

it('offers no Edit to a viewer who cannot edit', async () => {
    setup({}, false);
    await screen.findByText('Prisma v2');
    expect(screen.queryByRole('link', { name: 'Edit' })).toBeNull();
});

it('offers Check a session, not Edit, for a project visit type', async () => {
    setup({ projectId: 'j1', label: '3T base', canCheckSessions: true }, true);
    expect(await screen.findByRole('link', { name: 'Check a session' })).toHaveAttribute(
        'href',
        '/projects/j1/protocols/3T%20base/check'
    );
    expect(screen.queryByRole('link', { name: 'Edit' })).toBeNull();
});

it('offers no Check a session to a viewer without a checking role', async () => {
    setup({ projectId: 'j1', label: '3T base' }, true);
    await screen.findByText('Prisma v2');
    expect(screen.queryByRole('link', { name: 'Check a session' })).toBeNull();
});

it('sends a project-owned protocol to the project edit page', async () => {
    setup({}, true, { kind: 'project', id: 'j1' });
    expect(await screen.findByRole('link', { name: 'Edit' })).toHaveAttribute('href', '/projects/j1/protocols/edit/p1');
});
