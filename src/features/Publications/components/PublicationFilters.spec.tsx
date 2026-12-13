import { EMPTY_PUBLICATION_FILTERS, IPublicationFilters } from '@/features/Publications/hooks/useSearchPublications';
import { IBrainlifeLiteProfile, userQueries } from '@/domains/user/userQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import themeMui from '@/app/theme';
import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PublicationFilters from './PublicationFilters';

vi.mock('@/app/axios.config', () => ({
    default: {
        get: vi.fn(() => Promise.resolve({ data: {} })),
        interceptors: {
            request: { use: vi.fn() },
            response: { use: vi.fn() },
        },
    },
}));

const t1: IDataType = { _id: 'datatype-t1', name: 'T1' };
const fmri: IDataType = { _id: 'datatype-fmri', name: 'fMRI' };
const alphaApp: IApp = { _id: 'app-1', name: 'Alpha App', desc: '', inputs: [], outputs: [] };
const betaApp: IApp = { _id: 'app-2', name: 'Beta App', desc: '', inputs: [], outputs: [] };
const ada: IBrainlifeLiteProfile = { sub: 101, fullname: 'Ada Author' };
const bob: IBrainlifeLiteProfile = { sub: 102, fullname: 'Bob Builder' };

const onFiltersChange = vi.fn();
const onClearFilters = vi.fn();

function renderFilters(filters: IPublicationFilters = EMPTY_PUBLICATION_FILTERS) {
    const authorIds = ['101', '102'];
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false, staleTime: Infinity, gcTime: Infinity } },
    });
    queryClient.setQueryData(userQueries.byIds.ids(authorIds, false).queryKey, {
        count: 2,
        profiles: [ada, bob],
    });

    return render(
        <QueryClientProvider client={queryClient}>
            <ThemeProvider theme={themeMui}>
                <PublicationFilters
                    filters={filters}
                    filterOptions={{ datatypes: [t1, fmri], apps: [alphaApp, betaApp], tags: ['neuro'] }}
                    authorIds={authorIds}
                    onFiltersChange={onFiltersChange}
                    onClearFilters={onClearFilters}
                />
            </ThemeProvider>
        </QueryClientProvider>
    );
}

beforeEach(() => {
    onFiltersChange.mockReset();
    onClearFilters.mockReset();
    // The datatype chip observes its size, and jsdom has no ResizeObserver.
    vi.stubGlobal(
        'ResizeObserver',
        class {
            observe() {}
            unobserve() {}
            disconnect() {}
        }
    );
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('PublicationFilters', () => {
    it('reports a selected author', async () => {
        renderFilters();

        fireEvent.mouseDown(screen.getByPlaceholderText('Authors'));
        fireEvent.click(await screen.findByText(/Bob Builder/));

        expect(onFiltersChange).toHaveBeenCalledWith({ ...EMPTY_PUBLICATION_FILTERS, authors: [bob] });
    });

    it('reports a selected datatype', async () => {
        renderFilters();

        fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Datatypes' }));
        fireEvent.click(await screen.findByText('fMRI'));

        expect(onFiltersChange).toHaveBeenCalledWith({ ...EMPTY_PUBLICATION_FILTERS, datatypes: [fmri] });
    });

    it('reports a selected app', async () => {
        renderFilters();

        fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Apps' }));
        fireEvent.click(await screen.findByText('Beta App'));

        expect(onFiltersChange).toHaveBeenCalledWith({ ...EMPTY_PUBLICATION_FILTERS, apps: [betaApp] });
    });

    it('keeps the other filters when one changes', async () => {
        renderFilters({ ...EMPTY_PUBLICATION_FILTERS, tags: ['neuro'], datatypes: [t1] });

        fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Apps' }));
        fireEvent.click(await screen.findByText('Alpha App'));

        expect(onFiltersChange).toHaveBeenCalledWith({
            ...EMPTY_PUBLICATION_FILTERS,
            tags: ['neuro'],
            datatypes: [t1],
            apps: [alphaApp],
        });
    });

    describe('clear filters button', () => {
        it('is hidden when no filter is active', () => {
            renderFilters();

            expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();
        });

        it.each([
            ['author', { authors: [ada] }],
            ['datatype', { datatypes: [t1] }],
            ['app', { apps: [alphaApp] }],
            ['tag', { tags: ['neuro'] }],
        ])('appears and clears when the %s filter is active', (_name, activeFilter) => {
            renderFilters({ ...EMPTY_PUBLICATION_FILTERS, ...activeFilter });

            fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

            expect(onClearFilters).toHaveBeenCalledTimes(1);
        });

        it('stays hidden for a text search alone', () => {
            renderFilters({ ...EMPTY_PUBLICATION_FILTERS, titleSearch: 'connectivity' });

            expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();
        });
    });
});
