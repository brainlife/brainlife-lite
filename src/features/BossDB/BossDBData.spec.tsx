import theme from '@/themeMui';
import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import BossDBData from './BossDBData';
import { BossDBNavigationProvider } from './contexts/BossDBNavigationContext';

vi.mock('@/components/CopyDatasetsToProjectButton', () => ({
    default: ({ children }: { children: string }) => <button type="button">{children}</button>,
}));

const { get, post } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock('axios', async () => {
    const actual = await vi.importActual<typeof import('axios')>('axios');
    return {
        default: Object.assign(actual.default.create(), {
            get,
            post,
            create: actual.default.create.bind(actual.default),
        }),
    };
});

const experimentNames = ['scan', 'empty', ...Array.from({ length: 18 }, (_, index) => `exp-${index}`), 'later'];

function metadataResource(attributes: Record<string, unknown>) {
    return { type: 'metadata', id: attributes.ID, attributes };
}

function renderData(collections = ['bossdb://storage'], initialEntry = '/public-datasets/bossdb/coll/data') {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    get.mockImplementation((url: string) => {
        if (String(url).includes('/api/bossdb/mongo-data.json')) {
            return Promise.resolve({
                data: { coll: { id: 'coll', name: 'Collection', collections } },
            });
        }
        return Promise.reject(new Error(`unexpected ${url}`));
    });
    return render(
        <MemoryRouter initialEntries={[initialEntry]}>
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
        post.mockReset();
        post.mockImplementation((url: string, body: { Collection?: string; Experiment?: string }) => {
            if (String(url).endsWith('/experiments/query')) {
                return Promise.resolve({
                    data: {
                        count: experimentNames.length,
                        data: experimentNames.map((name) =>
                            metadataResource({
                                ID: `bossdb://storage/${name}`,
                                Name: name,
                                Collection: body.Collection,
                                BossDBURI: `https://api.bossdb.io/v1/collection/storage/experiment/${name}`,
                            })
                        ),
                    },
                });
            }
            if (String(url).endsWith('/channels/query')) {
                const experiment = body.Experiment?.split('/').pop() ?? '';
                const channels = experiment === 'empty' ? [] : experiment === 'scan' ? ['em', 'seg'] : ['em'];
                return Promise.resolve({
                    data: {
                        count: channels.length,
                        data: channels.map((channel) =>
                            metadataResource({
                                ID: `${body.Experiment}/${channel}`,
                                Name: channel,
                                Experiment: body.Experiment,
                                ChannelType: channel === 'seg' ? 'Segmentation' : 'Image',
                                DataType: channel === 'seg' ? 'Segmentation' : 'Imagery',
                                BossDBURI: `https://api.bossdb.io/v1/collection/storage/experiment/${experiment}/channel/${channel}`,
                            })
                        ),
                    },
                });
            }
            return Promise.reject(new Error(`unexpected ${url}`));
        });
    });

    it('groups the current page by experiment and selects channels, not the whole archive', async () => {
        renderData();

        expect(await screen.findByText('scan')).toBeInTheDocument();
        expect(screen.getByText('bossdb://storage/scan')).toBeInTheDocument();
        expect(screen.getByText('empty')).toBeInTheDocument();
        expect(screen.queryByLabelText('Experiment')).not.toBeInTheDocument();
        expect(screen.queryByLabelText('Collection')).not.toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter BossDB experiment name')).toBeInTheDocument();
        expect(screen.getAllByText('bossdb').length).toBeGreaterThan(0);
        expect(screen.queryByRole('columnheader', { name: 'Type' })).not.toBeInTheDocument();
        const emCheckbox = screen.getByRole('checkbox', { name: 'Select em in scan' });
        expect(emCheckbox).toBeInTheDocument();
        expect(screen.getByRole('checkbox', { name: 'Select seg in scan' })).toBeInTheDocument();

        fireEvent.click(emCheckbox);
        expect(await screen.findByRole('button', { name: 'Clear selection' })).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }));
        expect(screen.queryByRole('button', { name: 'Clear selection' })).not.toBeInTheDocument();
        expect(emCheckbox).not.toBeChecked();

        const scanCell = screen.getByText('scan').closest('td');
        expect(scanCell).toHaveAttribute('rowspan', '2');
        expect(screen.getByText('empty').closest('td')).toHaveAttribute('rowspan', '1');

        await waitFor(() => {
            const listed = post.mock.calls
                .filter(([url]) => String(url).endsWith('/channels/query'))
                .map(([, body]) => (body as { Experiment?: string }).Experiment ?? '');
            expect(listed).toContain('bossdb://storage/scan');
            expect(listed).not.toContain('bossdb://storage/later');
            expect(listed).toHaveLength(10);
        });
    });

    it('offers a collection selector when a project has more than one collection', async () => {
        renderData(['bossdb://witvliet2020', 'bossdb://mulcahy2022']);

        expect(await screen.findByLabelText('Collection')).toBeInTheDocument();
        await waitFor(() => {
            const queried = post.mock.calls
                .filter(([url]) => String(url).endsWith('/experiments/query'))
                .map(([, body]) => (body as { Collection?: string }).Collection);
            expect(queried).toEqual(['bossdb://witvliet2020']);
        });

        fireEvent.mouseDown(screen.getByLabelText('Collection'));
        fireEvent.click(screen.getByRole('option', { name: 'mulcahy2022' }));

        await waitFor(() => {
            const queried = post.mock.calls
                .filter(([url]) => String(url).endsWith('/experiments/query'))
                .map(([, body]) => (body as { Collection?: string }).Collection);
            expect(queried).toContain('bossdb://mulcahy2022');
        });
    });
});
