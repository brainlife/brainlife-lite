import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import CardProtocolCompliance from './CardProtocolCompliance';

const authState = vi.hoisted(() => ({ value: { auth: { payload: { sub: 1 } } } }));
vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn(), put: vi.fn() } }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => authState.value }));
vi.mock('@/ui/DicompareEmbed', () => ({ DicompareEmbed: () => <div>report view</div> }));

const mockGet = vi.mocked(axiosInstance.get);
const row = (id: string, over = {}) => ({
    _id: id,
    project: 'p',
    label: 'Baseline',
    protocol: 'a',
    version: 2,
    session: { subject: '01', session: 'x' },
    source: 'cli',
    summary: { acquisitions: 3, passed: 1, failed: 1, warnings: 1 },
    status: 'flagged',
    posted_status: 'flagged',
    user_id: 'u',
    create_date: '2026-01-01',
    ...over,
});

function setup(project: object, reports: ReturnType<typeof row>[] = [row('r1')], listError?: object) {
    const full = { _id: 'p', name: 'P', admins: [], members: [], guests: [], ...project };
    mockGet.mockImplementation(async (url: string) => {
        if (url.endsWith('project/p')) return { data: full };
        if (url.endsWith('project/p/compliance') && listError) throw listError;
        if (url.endsWith('project/p/compliance')) return { data: { count: reports.length, reports } };
        if (url.endsWith('compliance/r1')) return { data: { ...reports[0], report: { complianceResults: [] } } };
        if (url.endsWith('protocol/a')) return { data: { name: 'Prisma', version: { version: 2, schema: {} } } };
        throw Object.assign(new Error('x'), { isAxiosError: true, response: { status: 404 } });
    });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(['projects', 'details', 'p'], full);
    return render(
        <QueryClientProvider client={client}>
            <MemoryRouter>
                <CardProtocolCompliance project={full as never} />
            </MemoryRouter>
        </QueryClientProvider>
    );
}

const entries = [
    { label: 'Baseline', protocol: 'a', version: 2 },
    { label: 'Follow-up', protocol: 'gone', version: 1 },
];

describe('CardProtocolCompliance', () => {
    beforeEach(() => {
        mockGet.mockReset();
        authState.value = { auth: { payload: { sub: 1 } } };
    });

    it('asks admins to choose a protocol when none is set', async () => {
        setup({ admins: ['1'] });
        expect(await screen.findByText(/has no protocol yet/)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Change' })).toHaveAttribute(
            'href',
            '/projects/p/settings?section=protocols'
        );
    });

    it('lists one header row per visit type, a removed protocol as (removed protocol)', async () => {
        setup({ admins: ['1'], protocols: entries });
        expect(await screen.findByText('Prisma v2')).toBeInTheDocument();
        expect(await screen.findByText('(removed protocol) v1')).toBeInTheDocument();
    });

    it('shows the visit type on each session row', async () => {
        setup({ members: ['1'], protocols: entries });
        expect(await screen.findByRole('button', { name: 'sub-01 / ses-x' })).toBeInTheDocument();
        expect(screen.getAllByText('Baseline').length).toBeGreaterThanOrEqual(2);
        expect(screen.getByText('3 acquisitions · 1 failed · 1 with warnings')).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Change' })).not.toBeInTheDocument();
    });

    it('lets a member but not a guest decide a flagged report', async () => {
        const { unmount } = setup({ members: ['1'], protocols: entries });
        fireEvent.click(await screen.findByRole('button', { name: 'sub-01 / ses-x' }));
        expect(await screen.findByRole('button', { name: 'Accept' })).toBeDisabled();
        unmount();
        setup({ guests: ['1'], protocols: entries });
        fireEvent.click(await screen.findByRole('button', { name: 'sub-01 / ses-x' }));
        expect(await screen.findByText('report view')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Accept' })).not.toBeInTheDocument();
    });
});

describe('CardProtocolCompliance platform admins and stale sign-ins', () => {
    beforeEach(() => {
        mockGet.mockReset();
    });

    it('shows a platform administrator the card as a project admin', async () => {
        authState.value = { auth: { payload: { sub: 1, scopes: { warehouse: ['admin'] } } } } as never;
        setup({});
        expect(await screen.findByText(/has no protocol yet/)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Change' })).toBeInTheDocument();
    });

    it('hides the card from a signed-in stranger', () => {
        authState.value = { auth: { payload: { sub: 1, scopes: { warehouse: ['user'] } } } } as never;
        setup({ protocols: entries });
        expect(screen.queryByText('Protocol and compliance')).not.toBeInTheDocument();
    });

    it('says the sign-in expired instead of a generic error', async () => {
        authState.value = { auth: { payload: { sub: 1 } } };
        const stale = Object.assign(new Error('x'), {
            isAxiosError: true,
            response: { status: 401, data: { message: 'UnauthorizedError: invalid signature' } },
        });
        setup({ members: ['1'], protocols: entries }, [], stale);
        expect(await screen.findByText(/Your sign-in has expired/)).toBeInTheDocument();
        expect(screen.queryByText(/Could not load the compliance reports/)).not.toBeInTheDocument();
    });

    // a 500 naming an UnauthorizedError is not retried, so the error shows without waiting
    const failure = Object.assign(new Error('x'), {
        isAxiosError: true,
        response: { status: 500, data: { message: 'UnauthorizedError' } },
    });

    it('says when the reports cannot be loaded and when there are none', async () => {
        const { unmount } = setup({ members: ['1'], protocols: entries }, [], failure);
        expect(await screen.findByText('Could not load the compliance reports.')).toBeInTheDocument();
        expect(screen.queryByText('No sessions have been checked yet.')).not.toBeInTheDocument();
        unmount();
        setup({ members: ['1'], protocols: entries }, []);
        expect(await screen.findByText('No sessions have been checked yet.')).toBeInTheDocument();
    });

    it.each([
        { state: 'failed', id: 'r2', text: 'There was an error loading this report.' },
        { state: 'was failure', id: 'r3', text: "You don't have access to this report." },
    ])('explains a report that $state', async ({ id, text }) => {
        setup({ members: ['1'], protocols: entries }, [row(id)]);
        const getReport = mockGet.getMockImplementation();
        mockGet.mockImplementation(async (url: string) => {
            if (url.endsWith('compliance/r2')) throw failure;
            if (url.endsWith('compliance/r3')) return { data: null };
            return getReport?.(url);
        });
        fireEvent.click(await screen.findByRole('button', { name: 'sub-01 / ses-x' }));
        expect(await screen.findByText(text)).toBeInTheDocument();
        expect(screen.queryByText('report view')).not.toBeInTheDocument();
    });
});

describe('CardProtocolCompliance decisions and names', () => {
    beforeEach(() => {
        mockGet.mockReset();
        vi.mocked(axiosInstance.put).mockReset();
        authState.value = { auth: { payload: { sub: 1 } } };
    });

    it('sends the typed note with Accept', async () => {
        vi.mocked(axiosInstance.put).mockResolvedValue({ data: row('r1') });
        setup({ members: ['1'], protocols: entries });
        fireEvent.click(await screen.findByRole('button', { name: 'sub-01 / ses-x' }));
        fireEvent.change(await screen.findByLabelText(/Note/), { target: { value: 'motion is fine' } });
        fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
        await waitFor(() =>
            expect(axiosInstance.put).toHaveBeenCalledWith(expect.stringMatching(/compliance\/r1$/), {
                status: 'accepted',
                note: 'motion is fine',
            })
        );
    });

    it('shows Accepted for a flagged report that was accepted, with its note and change buttons', async () => {
        setup({ members: ['1'], protocols: entries }, [row('r1', { status: 'accepted', note: 'ok by PI' })]);
        expect(await screen.findByText('Accepted')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'sub-01 / ses-x' }));
        expect(await screen.findByDisplayValue('ok by PI')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Change to rejected' })).toBeEnabled();
    });

    it('still shows the stored report, with a note, when the protocol cannot be read', async () => {
        setup({ members: ['1'], protocols: [{ label: 'Baseline', protocol: 'gone', version: 1 }] }, [
            row('r1', { protocol: 'gone', version: 1 }),
        ]);
        fireEvent.click(await screen.findByRole('button', { name: 'sub-01 / ses-x' }));
        expect(
            await screen.findByText(
                'The protocol for this visit type is no longer available; showing the stored results.'
            )
        ).toBeInTheDocument();
        expect(screen.getByText('report view')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Reject' })).toBeInTheDocument();
    });

    it('shows a placeholder, not (removed protocol), while names load', async () => {
        setup({ members: ['1'], protocols: entries });
        expect(screen.queryByText(/removed protocol/)).not.toBeInTheDocument();
        expect(await screen.findByText('Prisma v2')).toBeInTheDocument();
    });
});

describe('CardProtocolCompliance Check a session', () => {
    beforeEach(() => {
        mockGet.mockReset();
        authState.value = { auth: { payload: { sub: 1 } } };
    });

    it('links each visit type to its check page for members', async () => {
        setup({ members: ['1'], protocols: entries });
        const links = await screen.findAllByRole('link', { name: 'Check a session' });
        expect(links.map((l) => l.getAttribute('href'))).toEqual([
            '/projects/p/protocols/Baseline/check',
            '/projects/p/protocols/Follow-up/check',
        ]);
    });

    it('offers it to no guest', async () => {
        setup({ guests: ['1'], protocols: entries });
        await screen.findByText('Prisma v2');
        expect(screen.queryByRole('link', { name: 'Check a session' })).toBeNull();
    });
});
