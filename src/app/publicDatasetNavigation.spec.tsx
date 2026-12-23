import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import Breadcrumbs from '@/ui/Breadcrumbs';
import { rememberDatasetSearch, usePublicDatasetBreadcrumb, useRestoreDatasetSearch } from './publicDatasetNavigation';

const url = '/public-datasets?q=mouse&source=dandi&datatype=neuro%2Fnwb&sort=size-desc&page=3&limit=10';
function Detail() {
    const crumb = usePublicDatasetBreadcrumb();
    const { pathname } = useLocation();
    return (
        <>
            <Breadcrumbs breadcrumbs={[crumb, { name: 'Dataset' }]} />
            <Link to={`${pathname}/data`}>Data tab</Link>
        </>
    );
}
function Search({ detail, ready }: { detail: string; ready: boolean }) {
    useRestoreDatasetSearch(ready);
    return (
        <>
            <div data-testid="url">{useLocation().search}</div>
            <Link to={detail} onClick={() => rememberDatasetSearch(detail, url, 780)}>
                Open dataset
            </Link>
        </>
    );
}
beforeEach(() => {
    sessionStorage.clear();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

describe('return to universal dataset search', () => {
    it.each(['dandi', 'ember', 'bossdb', 'library'])(
        'restores %s search context after visiting a detail tab',
        async (source) => {
            const detail = `/public-datasets/${source}/123`;
            render(
                <MemoryRouter initialEntries={[url]}>
                    <Routes>
                        <Route path="/public-datasets" element={<Search detail={detail} ready />} />
                        <Route path="/public-datasets/:source/:id/*" element={<Detail />} />
                    </Routes>
                </MemoryRouter>
            );
            fireEvent.click(screen.getByRole('link', { name: 'Open dataset' }));
            fireEvent.click(screen.getByRole('link', { name: 'Data tab' }));
            const back = screen.getByRole('link', { name: 'Public datasets' });
            expect(back).toHaveAttribute('href', url);
            fireEvent.click(back);
            expect(screen.getByTestId('url')).toHaveTextContent(url.slice('/public-datasets'.length));
            await waitFor(() => expect(window.scrollTo).toHaveBeenCalledWith({ top: 780, behavior: 'instant' }));
        }
    );
    it('waits for results before restoring scroll on a reload/back navigation', async () => {
        rememberDatasetSearch('/public-datasets/library/123', url, 900);
        const page = (ready: boolean) => (
            <MemoryRouter initialEntries={[url]}>
                <Search detail="unused" ready={ready} />
            </MemoryRouter>
        );
        const { rerender } = render(page(false));
        expect(window.scrollTo).not.toHaveBeenCalled();
        rerender(page(true));
        await waitFor(() => expect(window.scrollTo).toHaveBeenCalledWith({ top: 900, behavior: 'instant' }));
    });
    it.each([
        ['a string', 'text'],
        ['null', null],
        ['an entry with no saved time', { url, scrollY: 10 }],
        ['a scroll position that is not a number', { url, scrollY: '10', savedAt: Date.now() }],
    ])('ignores a stored entry that is %s', (_, entry) => {
        sessionStorage.setItem(
            'public-dataset-navigation-v1',
            JSON.stringify({ '/public-datasets/dandi/123': entry, [url]: entry })
        );
        render(
            <MemoryRouter initialEntries={['/public-datasets/dandi/123']}>
                <Detail />
            </MemoryRouter>
        );
        expect(screen.getByRole('link', { name: 'Public datasets' })).toHaveAttribute('href', '/public-datasets');

        rememberDatasetSearch('/public-datasets/library/456', url, 20);
        const stored = JSON.parse(sessionStorage.getItem('public-dataset-navigation-v1') ?? '{}') as object;
        expect(Object.keys(stored)).toEqual([url, '/public-datasets/library/456']);
    });
    it('uses the universal page for direct links and ignores invalid or external return URLs', () => {
        rememberDatasetSearch('/public-datasets/dandi/123', 'https://example.com', 10);
        sessionStorage.setItem('public-dataset-navigation-v1', 'null');
        render(
            <MemoryRouter initialEntries={['/public-datasets/dandi/123']}>
                <Detail />
            </MemoryRouter>
        );
        expect(screen.getByRole('link', { name: 'Public datasets' })).toHaveAttribute('href', '/public-datasets');
    });
});
