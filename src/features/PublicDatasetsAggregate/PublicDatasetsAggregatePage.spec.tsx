import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { ThemeProvider } from '@mui/material';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import theme from '@/app/theme';
import PublicDatasetsAggregatePage from './PublicDatasetsAggregatePage';
import useGetPublicDatasets, { PublicDataset } from './hooks/useGetPublicDatasets';

vi.mock('./hooks/useGetPublicDatasets', async (importOriginal) => ({
    ...(await importOriginal<typeof import('./hooks/useGetPublicDatasets')>()),
    default: vi.fn(),
}));

const datasets: PublicDataset[] = [
    {
        key: 'dandi:1',
        id: '1',
        source: 'dandi',
        sourceLabel: 'DANDI',
        name: 'Mouse visual cortex',
        caption: 'DANDI Dataset 1',
        description: 'Visual responses',
        href: '/public-datasets/dandi/1',
        datatypes: [],
    },
    {
        key: 'bossdb:2',
        id: '2',
        source: 'bossdb',
        sourceLabel: 'BossDB',
        name: 'Human cortex',
        caption: 'BossDB Collection 2',
        description: 'Microscopy',
        href: '/public-datasets/bossdb/2',
        datatypes: ['EM'],
        tags: ['connectomics', 'mouse', 'cortex', 'segmentation', 'synapses'],
        subjects: 0,
    },
];
const retry = vi.fn();
function Location() {
    return <div data-testid="location">{useLocation().search}</div>;
}
function showPage(url = '/public-datasets') {
    return render(
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
            <ThemeProvider theme={theme}>
                <MemoryRouter initialEntries={[url]}>
                    <Location />
                    <Routes>
                        <Route path="/public-datasets" element={<PublicDatasetsAggregatePage />} />
                    </Routes>
                </MemoryRouter>
            </ThemeProvider>
        </QueryClientProvider>
    );
}

beforeEach(() => {
    sessionStorage.clear();
    vi.mocked(useGetPublicDatasets).mockReturnValue({
        data: datasets,
        isLoading: false,
        isFetching: false,
        isError: false,
        hasPartialError: false,
        failedDatatypeSources: [],
        loadingDatatypeSources: [],
        failedSources: [],
        loadingSources: [],
        retryFailedSources: retry,
    });
    retry.mockClear();
});
afterEach(cleanup);

describe('public dataset discovery', () => {
    it('searches BossDB tags and displays them separately from datatypes', () => {
        showPage('/public-datasets?q=synapses');
        expect(screen.getAllByRole('article')).toHaveLength(1);
        const result = within(screen.getByRole('article'));
        expect(result.getByText('Human cortex')).toBeInTheDocument();
        expect(result.getByText('Datatypes')).toBeInTheDocument();
        expect(result.getByText('EM')).toBeInTheDocument();
        expect(result.getByText('Tags')).toBeInTheDocument();
        expect(result.getByText('connectomics')).toBeInTheDocument();
        expect(result.getByText('+1')).toBeInTheDocument();
        fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Datatype' }));
        expect(screen.queryByRole('option', { name: 'connectomics' })).not.toBeInTheDocument();
    });

    it('separates OpenNeuro and Dataset Library counts, logos, and URL filters', () => {
        vi.mocked(useGetPublicDatasets).mockReturnValue({
            ...vi.mocked(useGetPublicDatasets)(),
            data: [
                {
                    ...datasets[0],
                    key: 'collections:on',
                    source: 'openneuro',
                    sourceLabel: 'OpenNeuro',
                    name: 'OpenNeuro study',
                    href: '/public-datasets/library/on',
                },
                {
                    ...datasets[0],
                    key: 'collections:other',
                    source: 'collections',
                    sourceLabel: 'Dataset Library',
                    name: 'Library study',
                    href: '/public-datasets/library/other',
                },
            ],
        });
        showPage('/public-datasets?source=openneuro');
        const openneuro = screen.getByRole('button', { name: /OpenNeuro 1/ });
        const library = screen.getByRole('button', { name: /Dataset Library 1/ });
        expect(openneuro).toHaveAttribute('aria-pressed', 'true');
        expect(openneuro.querySelector('img')).toHaveAttribute('src', expect.stringContaining('openneuro.png'));
        expect(library.querySelector('img')).toHaveAttribute('src', expect.stringContaining('logo.svg'));
        expect(screen.getAllByRole('article')).toHaveLength(1);
        expect(screen.getByRole('article')).toHaveTextContent('OpenNeuro study');
        fireEvent.click(library);
        expect(screen.getByTestId('location')).toHaveTextContent('source=collections');
        expect(screen.getByRole('article')).toHaveTextContent('Library study');
        fireEvent.click(screen.getByRole('button', { name: /All sources 2/ }));
        expect(screen.getAllByRole('article')).toHaveLength(2);
    });

    it('lets users search and clear the datatype picker with the keyboard', () => {
        showPage();
        const picker = screen.getByRole('combobox', { name: 'Datatype' });
        fireEvent.focus(picker);
        fireEvent.change(picker, { target: { value: 'em' } });
        expect(screen.getByRole('option', { name: 'EM' })).toBeInTheDocument();
        fireEvent.keyDown(picker, { key: 'ArrowDown' });
        fireEvent.keyDown(picker, { key: 'Enter' });
        expect(screen.getByTestId('location')).toHaveTextContent('datatype=EM');
        expect(screen.getAllByRole('article')).toHaveLength(1);
        fireEvent.keyDown(picker, { key: 'Escape' });
        expect(screen.getAllByRole('article')).toHaveLength(2);
        expect(screen.getByTestId('location').textContent).toBe('');
    });

    it('opens compact search help and explains author coverage', () => {
        showPage();
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Search help' }));
        const help = screen.getByRole('dialog', { name: 'Search help' });
        expect(help).toHaveTextContent('Author names are available for the Dataset Library');
        expect(help).toHaveTextContent('DANDI and EMBER include contact names');
        fireEvent.click(screen.getByRole('button', { name: 'Close search help' }));
        expect(screen.getByRole('button', { name: 'Search help' })).toHaveAttribute('aria-expanded', 'false');
    });

    it('keeps results and complete unfiltered counts visible while datatype labels load', () => {
        vi.mocked(useGetPublicDatasets).mockReturnValue({
            ...useGetPublicDatasets(),
            isFetching: true,
            loadingDatatypeSources: ['dandi'],
        });
        showPage();
        expect(screen.getByRole('button', { name: 'DANDI 1' })).toBeInTheDocument();
        expect(screen.getByRole('progressbar', { name: 'Loading public datasets' })).toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
        expect(screen.queryByRole('navigation', { name: 'pagination navigation' })).not.toBeInTheDocument();
        expect(screen.getAllByRole('article')).toHaveLength(2);
        expect(useGetPublicDatasets).toHaveBeenLastCalledWith({ requireDatatypes: false });
        fireEvent.change(screen.getByRole('textbox', { name: 'Search public datasets' }), {
            target: { value: 'nwb' },
        });
        expect(useGetPublicDatasets).toHaveBeenLastCalledWith({ requireDatatypes: true });
    });

    it('reports a datatype failure without hiding catalog results or invalidating unfiltered counts', () => {
        vi.mocked(useGetPublicDatasets).mockReturnValue({
            ...useGetPublicDatasets(),
            failedDatatypeSources: ['dandi'],
        });
        showPage();
        expect(screen.getByRole('alert')).toHaveTextContent('Datatype information for DANDI could not be loaded');
        expect(screen.getByRole('button', { name: 'DANDI 1' })).toBeInTheDocument();
        expect(screen.getAllByRole('article')).toHaveLength(2);
        fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
        expect(retry).toHaveBeenCalledOnce();
    });

    it('combines source and multiword search, preserves the URL, and clears filters', () => {
        showPage('/public-datasets?q=cortex+mouse&source=dandi');
        expect(screen.getByRole('link', { name: 'Mouse visual cortex' })).toHaveAttribute(
            'href',
            '/public-datasets/dandi/1'
        );
        expect(screen.queryByRole('link', { name: 'Human cortex' })).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
        expect(screen.getAllByRole('article')).toHaveLength(2);
        expect(screen.getByTestId('location').textContent).toBe('');
        fireEvent.change(screen.getByRole('textbox', { name: 'Search public datasets' }), {
            target: { value: 'Human' },
        });
        expect(screen.getByTestId('location')).toHaveTextContent('?q=Human');
        expect(screen.getAllByRole('article')).toHaveLength(1);
    });

    it('recovers from a search with no results', () => {
        showPage('/public-datasets?q=missing');
        expect(screen.getByRole('alert')).toHaveTextContent('No datasets found');
        fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
        expect(screen.getAllByRole('article')).toHaveLength(2);
    });

    it('clamps stale pagination and resets the page when switching source', () => {
        showPage('/public-datasets?page=999&limit=10');
        expect(screen.getByRole('status')).toHaveTextContent('Showing 1–2');
        fireEvent.click(screen.getByRole('button', { name: 'BossDB 1' }));
        expect(screen.getByTestId('location').textContent).not.toContain('page=');
        expect(screen.getAllByRole('article')).toHaveLength(1);
    });

    it('filters only reported datatypes and omits unknown subject counts', () => {
        showPage('/public-datasets?datatype=EM');
        const card = screen.getByRole('article');
        expect(within(card).getByRole('link', { name: 'Human cortex' })).toBeInTheDocument();
        expect(within(card).getByText(/0 subjects/)).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
        const dandi = screen.getByRole('link', { name: 'Mouse visual cortex' }).closest('article')!;
        expect(dandi).not.toHaveTextContent('subjects');
        expect(dandi).not.toHaveTextContent('sessions');
    });

    it('includes both archives in the NWB filter with matching source counts', () => {
        vi.mocked(useGetPublicDatasets).mockReturnValue({
            ...useGetPublicDatasets(),
            data: [
                { ...datasets[0], datatypes: ['neuro/nwb'] },
                {
                    ...datasets[0],
                    key: 'ember:3',
                    id: '3',
                    source: 'ember',
                    sourceLabel: 'EMBER',
                    name: 'EMBER neural recordings',
                    href: '/public-datasets/ember/3',
                    datatypes: ['neuro/nwb'],
                },
                {
                    ...datasets[0],
                    key: 'ember:4',
                    id: '4',
                    source: 'ember',
                    sourceLabel: 'EMBER',
                    name: 'Supporting ZIP MP4 TXT files',
                    href: '/public-datasets/ember/4',
                    datatypes: [],
                },
                datasets[1],
            ],
        });
        showPage('/public-datasets?datatype=neuro%2Fnwb');
        expect(screen.getAllByRole('article')).toHaveLength(2);
        expect(screen.getByRole('button', { name: 'DANDI 1' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'EMBER 1' })).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Supporting ZIP MP4 TXT files' })).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'EMBER 1' }));
        expect(screen.getAllByRole('article')).toHaveLength(1);
        expect(screen.getByRole('link', { name: 'EMBER neural recordings' })).toBeInTheDocument();
    });

    it('shows available results while other sources load and retries failed sources', () => {
        vi.mocked(useGetPublicDatasets).mockReturnValue({
            data: datasets,
            isLoading: true,
            isFetching: true,
            isError: false,
            hasPartialError: true,
            failedDatatypeSources: [],
            loadingDatatypeSources: [],
            failedSources: ['ember'],
            loadingSources: ['collections'],
            retryFailedSources: retry,
        });
        const { rerender } = showPage();
        expect(screen.getAllByRole('article')).toHaveLength(2);
        expect(screen.getByRole('alert')).toHaveTextContent('EMBER could not be loaded');
        expect(screen.getByRole('button', { name: 'Retry' })).toBeDisabled();
        vi.mocked(useGetPublicDatasets).mockReturnValue({
            data: datasets,
            isLoading: false,
            isFetching: false,
            isError: false,
            hasPartialError: true,
            failedDatatypeSources: [],
            loadingDatatypeSources: [],
            failedSources: ['ember'],
            loadingSources: [],
            retryFailedSources: retry,
        });
        rerender(
            <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
                <ThemeProvider theme={theme}>
                    <MemoryRouter>
                        <PublicDatasetsAggregatePage />
                    </MemoryRouter>
                </ThemeProvider>
            </QueryClientProvider>
        );
        fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
        expect(retry).toHaveBeenCalledOnce();
    });
    it('counts the full catalog and finds records beyond the visible result page', () => {
        const catalog = Array.from({ length: 31 }, (_, index) => ({
            ...datasets[0],
            key: `dandi:${index}`,
            id: String(index),
            name: `Mouse study ${index}`,
        }));
        vi.mocked(useGetPublicDatasets).mockReturnValue({
            data: catalog,
            isLoading: false,
            isFetching: false,
            isError: false,
            hasPartialError: false,
            failedDatatypeSources: [],
            loadingDatatypeSources: [],
            failedSources: [],
            loadingSources: [],
            retryFailedSources: retry,
        });
        showPage();
        expect(screen.getByRole('button', { name: 'DANDI 31' })).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent('31 datasets');
        expect(screen.getAllByRole('article')).toHaveLength(20);
        fireEvent.change(screen.getByRole('textbox', { name: 'Search public datasets' }), {
            target: { value: 'Mouse study 30' },
        });
        expect(screen.getByRole('link', { name: 'Mouse study 30' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'DANDI 1' })).toBeInTheDocument();
        expect(screen.getAllByRole('article')).toHaveLength(1);
    });

    it.each([
        { state: 'partial results', partial: true, url: '/public-datasets', text: 'No matches in available sources.' },
        {
            state: 'no filter',
            partial: false,
            url: '/public-datasets',
            text: 'No datasets are available from the loaded sources.',
        },
        {
            state: 'a filter',
            partial: false,
            url: '/public-datasets?source=dandi',
            text: 'No datasets found. Try a broader search or remove a filter.',
        },
    ])('explains an empty list with $state', ({ partial, url, text }) => {
        vi.mocked(useGetPublicDatasets).mockReturnValue({
            data: [],
            isLoading: false,
            isFetching: false,
            isError: false,
            hasPartialError: partial,
            failedDatatypeSources: [],
            loadingDatatypeSources: [],
            failedSources: [],
            loadingSources: [],
            retryFailedSources: retry,
        });
        showPage(url);
        expect(screen.getByText(text)).toBeInTheDocument();
    });

    it('does not present an unavailable archive as zero datasets or a complete total', () => {
        vi.mocked(useGetPublicDatasets).mockReturnValue({
            data: datasets,
            isLoading: false,
            isFetching: false,
            isError: false,
            hasPartialError: true,
            failedDatatypeSources: [],
            loadingDatatypeSources: [],
            failedSources: ['ember'],
            loadingSources: [],
            retryFailedSources: retry,
        });
        showPage('/public-datasets?source=ember');
        expect(screen.getByRole('button', { name: 'All sources 2 available' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'EMBER Unavailable' })).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent('Dataset count unavailable');
        expect(screen.queryByText('No datasets found')).not.toBeInTheDocument();
    });
});
