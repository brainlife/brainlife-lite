import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import BossDBPage from '@/features/BossDB/BossDBPage';
import CollectionPage from '@/features/Collection/CollectionPage';
import DANDIPage from '@/features/DANDI/DANDIPage';
import EmberPage from '@/features/EMBER/EMBERPage';
import { bossDBQueries } from '@/domains/bossDB/bossDBQueries';
import { dandiQueries } from '@/domains/dandi/dandiQueries';
import { emberQueries } from '@/domains/ember/emberQueries';
import theme from '@/app/theme';
import { rememberDatasetSearch } from './publicDatasetNavigation';

const searchUrl = '/public-datasets?q=mouse&datatype=neuro%2Fnwb&page=2';
const pages = [
    ['dandi', DANDIPage],
    ['ember', EmberPage],
    ['bossdb', BossDBPage],
    ['library', CollectionPage],
] as const;

function Location() {
    const { pathname, search } = useLocation();
    return <div data-testid="location">{pathname + search}</div>;
}

beforeEach(() => sessionStorage.clear());
afterEach(cleanup);

describe('current archive detail pages return to universal search', () => {
    it.each(pages)('%s preserves search context after switching detail tabs', (source, Page) => {
        const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
        const archive = { identifier: '123', draft_version: { name: 'Mouse recordings' } };
        client.setQueryData<unknown>(dandiQueries.detail('123').queryKey, archive);
        client.setQueryData<unknown>(emberQueries.detail('123').queryKey, archive);
        client.setQueryData<unknown>(bossDBQueries.list().queryKey, { '123': { id: '123', name: 'Mouse microscopy' } });
        client.setQueryData<unknown>(['collections', '123'], {
            _id: '123',
            dataset_description: { Name: 'Mouse study' },
        });
        const detail = `/public-datasets/${source}/123`;
        rememberDatasetSearch(detail, searchUrl, 450);
        const { unmount } = render(
            <ThemeProvider theme={theme}>
                <QueryClientProvider client={client}>
                    <MemoryRouter initialEntries={[detail]}>
                        <Location />
                        <Routes>
                            <Route path="/public-datasets" element={<div>Universal search</div>} />
                            <Route
                                path={`/public-datasets/${source}/:${source === 'library' ? 'collectionId' : 'identifier'}`}
                                element={<Page />}
                            >
                                <Route index element={<div>Overview content</div>} />
                                <Route path="data" element={<div>Data content</div>} />
                            </Route>
                        </Routes>
                    </MemoryRouter>
                </QueryClientProvider>
            </ThemeProvider>
        );
        fireEvent.click(screen.getByRole('tab', { name: '2. Data' }));
        expect(screen.getByTestId('location').textContent).toContain(`${detail}/data`);
        const back = screen.getByRole('link', { name: 'Public datasets' });
        expect(back).toHaveAttribute('href', searchUrl);
        fireEvent.click(back);
        expect(screen.getByTestId('location').textContent).toBe(searchUrl);
        unmount();
        client.clear();
    });
});
