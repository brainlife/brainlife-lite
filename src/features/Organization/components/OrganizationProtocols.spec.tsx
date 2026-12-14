import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import { IProtocolRow } from '@/domains/protocol/protocolQueries';
import OrganizationProtocols from './OrganizationProtocols';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn() } }));
vi.mock('@/components/DicompareEmbed', () => ({ DicompareEmbed: () => <div>view</div> }));

const EditPageProbe = () => <div>edit page {useParams().id}</div>;

const row = (over: Partial<IProtocolRow> = {}): IProtocolRow => ({
    _id: 'p1',
    name: 'Prisma',
    scope: 'lab',
    owner: { kind: 'organization', id: 'o1' },
    current_version: 1,
    desc: 'old',
    ...over,
});

function setup(props: Partial<React.ComponentProps<typeof OrganizationProtocols>> = {}) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
        <QueryClientProvider client={client}>
            <MemoryRouter>
                <Routes>
                    <Route
                        path="/"
                        element={
                            <OrganizationProtocols
                                organizationId="o1"
                                kind="lab"
                                canEdit
                                protocols={[row()]}
                                {...props}
                            />
                        }
                    />
                    <Route path="/organizations/o1/protocols/:id" element={<EditPageProbe />} />
                    <Route path="/organizations/o1/protocols/:id/projects" element={<div>projects page</div>} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
}

describe('OrganizationProtocols', () => {
    beforeEach(() => {
        vi.mocked(axiosInstance.post).mockReset();
        vi.mocked(axiosInstance.put).mockReset();
        vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
        vi.stubEnv('VITE_DICOMPARE_URL', '/dicompare/');
    });

    it('summarizes the projects using a protocol and links to their list', async () => {
        setup({
            protocols: [
                row({ usage: { projects: 12, older: 4, flagged: 2, hidden: 8 } }),
                row({ _id: 'p2', name: 'Unused' }),
            ],
        });
        expect(screen.getByText('Not used by any project yet')).toBeTruthy();
        fireEvent.click(
            screen.getByText(
                "Used by 12 projects · 4 on an older version · 2 with flagged sessions · +8 private projects you can't see"
            )
        );
        expect(await screen.findByText('projects page')).toBeTruthy();
    });

    it('creates an empty protocol and goes to its edit page', async () => {
        vi.mocked(axiosInstance.post).mockResolvedValue({ data: { _id: 'new1', name: 'Skyra' } });
        const open = vi.spyOn(window, 'open');
        setup({ protocols: [] });
        fireEvent.click(screen.getByRole('button', { name: 'New protocol' }));
        expect(screen.getByRole('button', { name: 'Create' })).toBeDisabled();
        fireEvent.change(screen.getByLabelText(/Name/), { target: { value: 'Skyra' } });
        fireEvent.click(screen.getByRole('button', { name: 'Create' }));
        expect(await screen.findByText('edit page new1')).toBeInTheDocument();
        expect(open).not.toHaveBeenCalled();
        const body = vi.mocked(axiosInstance.post).mock.calls[0][1] as { owner: unknown; name: string };
        expect(body.owner).toEqual({ kind: 'organization', id: 'o1' });
        expect(body.name).toBe('Skyra');
        open.mockRestore();
    });

    it('links Edit to the protocol edit page on editable rows only', () => {
        setup({ protocols: [row(), row({ _id: 'c1', scope: 'center' })] });
        expect(screen.getAllByRole('link', { name: 'Edit' })).toHaveLength(1);
        expect(screen.getByRole('link', { name: 'Edit' })).toHaveAttribute('href', '/organizations/o1/protocols/p1');
    });

    it('hides New protocol and Rename from viewers who cannot edit', () => {
        setup({ canEdit: false });
        expect(screen.queryByRole('button', { name: 'New protocol' })).toBeNull();
        expect(screen.queryByRole('button', { name: 'Rename' })).toBeNull();
    });

    it('renames with PUT and sends both fields', async () => {
        vi.mocked(axiosInstance.put).mockResolvedValue({ data: {} });
        setup();
        fireEvent.click(screen.getByRole('button', { name: 'Rename' }));
        fireEvent.change(screen.getByLabelText(/Name/), { target: { value: 'Prisma 3T' } });
        fireEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() =>
            expect(axiosInstance.put).toHaveBeenCalledWith('https://wh.test/protocol/p1', {
                name: 'Prisma 3T',
                desc: 'old',
            })
        );
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    });

    it('copies a center protocol to the lab under a prefilled, editable name', async () => {
        vi.mocked(axiosInstance.post).mockResolvedValue({ data: {} });
        setup({ protocols: [row({ scope: 'center', name: 'Center T1' })] });
        fireEvent.click(screen.getByRole('button', { name: 'Copy to lab' }));
        expect(screen.getByLabelText(/Name/)).toHaveValue('Center T1 (lab copy)');
        fireEvent.change(screen.getByLabelText(/Name/), { target: { value: 'Our T1' } });
        fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
        await waitFor(() =>
            expect(axiosInstance.post).toHaveBeenCalledWith('https://wh.test/protocol/p1/copy', {
                owner: { kind: 'organization', id: 'o1' },
                name: 'Our T1',
            })
        );
    });
});

it('cuts the lab copy name prefill to 200 characters', () => {
    render(
        <QueryClientProvider client={new QueryClient()}>
            <MemoryRouter>
                <OrganizationProtocols
                    organizationId="o1"
                    kind="lab"
                    canEdit
                    protocols={[row({ scope: 'center', name: 'x'.repeat(200) })]}
                />
            </MemoryRouter>
        </QueryClientProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Copy to lab' }));
    expect((screen.getByLabelText(/Name/) as HTMLInputElement).value).toHaveLength(200);
});
