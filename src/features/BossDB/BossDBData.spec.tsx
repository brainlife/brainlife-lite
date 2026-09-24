import theme from '@/themeMui';
import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import BossDBData from './BossDBData';
import { BossDBNavigationProvider } from './contexts/BossDBNavigationContext';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('axios', async () => {
    const actual = await vi.importActual<typeof import('axios')>('axios');
    return {
        default: Object.assign(actual.default.create(), {
            get,
            create: actual.default.create.bind(actual.default),
        }),
    };
});

const experimentNames = ['scan', 'empty', ...Array.from({ length: 18 }, (_, index) => `exp-${index}`), 'later'];

function channelPayload(channel: string) {
    return {
        name: channel,
        type: channel === 'seg' ? 'annotation' : 'image',
        datatype: channel === 'seg' ? 'uint64' : 'uint8',
    };
}

function renderData() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
        <MemoryRouter initialEntries={['/public-datasets/bossdb/coll/data']}>
            <ThemeProvider theme={theme}>
                <QueryClientProvider client={client}>
                    <Routes>
                        <Route
                            path="/public-datasets/bossdb/:identifier/data"
                            element={
                                <BossDBNavigationProvider>
                                    <BossDBData />
                                </BossDBNavigationProvider>
                            }
                        />
                    </Routes>
                </QueryClientProvider>
            </ThemeProvider>
        </MemoryRouter>
    );
}

describe('BossDB data table', () => {
    beforeEach(() => {
        vi.stubGlobal(
            'ResizeObserver',
            class {
                observe() {}
                unobserve() {}
                disconnect() {}
            }
        );
        get.mockReset();
        get.mockImplementation((url: string) => {
            if (url.includes('/api/bossdb/mongo-data.json')) {
                return Promise.resolve({
                    data: { coll: { id: 'coll', name: 'Collection', locations: [{ uri: 'coll' }] } },
                });
            }
            if (url.endsWith('/experiment/')) {
                return Promise.resolve({ data: { experiments: experimentNames } });
            }
            const detail = url.match(/\/experiment\/([^/]+)\/channel\/([^/]+)\/$/);
            if (detail) return Promise.resolve({ data: channelPayload(decodeURIComponent(detail[2])) });
            const list = url.match(/\/experiment\/([^/]+)\/channel\/$/);
            if (list) {
                const experiment = decodeURIComponent(list[1]);
                const channels = experiment === 'empty' ? [] : experiment === 'scan' ? ['em', 'seg'] : ['em'];
                return Promise.resolve({ data: { channels } });
            }
            return Promise.reject(new Error(`unexpected ${url}`));
        });
    });

    it('groups the current page by experiment and selects channels, not the whole archive', async () => {
        renderData();

        expect(await screen.findByText('scan')).toBeInTheDocument();
        expect(screen.getByText('empty')).toBeInTheDocument();
        expect(screen.queryByLabelText('Experiment')).not.toBeInTheDocument();
        expect(screen.getByPlaceholderText('Search experiments…')).toBeInTheDocument();
        expect(screen.getAllByText('neuro/bossdb').length).toBeGreaterThan(0);
        expect(screen.getAllByText('uint8').length).toBeGreaterThan(0);
        expect(screen.getByText('uint64')).toBeInTheDocument();
        expect(screen.getByRole('checkbox', { name: 'Select em in scan' })).toBeInTheDocument();
        expect(screen.getByRole('checkbox', { name: 'Select seg in scan' })).toBeInTheDocument();

        const scanCell = screen.getByText('scan').closest('td');
        expect(scanCell).toHaveAttribute('rowspan', '2');
        expect(screen.getByText('empty').closest('td')).toHaveAttribute('rowspan', '1');

        await waitFor(() => {
            const listed = get.mock.calls
                .map(([url]) => String(url))
                .filter((url) => /\/channel\/$/.test(url))
                .map((url) => decodeURIComponent(url.match(/\/experiment\/([^/]+)\/channel\/$/)?.[1] ?? ''));
            expect(listed).toContain('scan');
            expect(listed).not.toContain('later');
            expect(listed).toHaveLength(20);
        });
    });
});
