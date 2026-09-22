import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import theme from '@/themeMui';
import BossDBSearchPage from './BossDBSearchPage';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));
const get = vi.mocked(axios.get);

function catalog() {
    return {
        data: Object.fromEntries(
            Array.from({ length: 25 }, (_, index) => {
                const id = String(index + 1).padStart(2, '0');
                return [
                    id,
                    {
                        id,
                        name: index === 12 ? 'Mouse cortex' : `Collection ${id}`,
                        blurb: index === 12 ? 'High resolution EM' : `Blurb ${id}`,
                        public: true,
                        date: `2020-01-${String(25 - index).padStart(2, '0')}`,
                        species: index === 12 ? ['Mus musculus'] : [],
                        tags: index === 12 ? ['connectome'] : [],
                        publications: [],
                        dataTypes: [],
                    },
                ];
            })
        ),
    };
}

function renderPage(
    initialEntries: string[] = ['/public-datasets/bossdb'],
    client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
) {
    return {
        client,
        ...render(
            <MemoryRouter initialEntries={initialEntries}>
                <ThemeProvider theme={theme}>
                    <QueryClientProvider client={client}>
                        <BossDBSearchPage />
                    </QueryClientProvider>
                </ThemeProvider>
            </MemoryRouter>
        ),
    };
}

describe('BossDB archive loading', () => {
    beforeEach(() => {
        get.mockReset();
        get.mockResolvedValue(catalog());
        window.scrollTo = vi.fn();
    });

    it('loads the catalog once and paginates in memory', async () => {
        renderPage();
        await screen.findByText('Collection 01');
        expect(screen.queryByText('Collection 11')).not.toBeInTheDocument();
        fireEvent.click(screen.getAllByRole('button', { name: 'Go to page 2' })[0]);
        await screen.findByText('Collection 11');
        expect(screen.queryByText('Collection 01')).not.toBeInTheDocument();
        expect(get).toHaveBeenCalledTimes(1);
    });

    it('filters and sorts the cached catalog without another request', async () => {
        renderPage();
        await screen.findByText('Collection 01');
        fireEvent.change(screen.getByPlaceholderText('Search BossDB collections'), { target: { value: 'mouse' } });
        await screen.findByText('Mouse cortex');
        expect(screen.queryByText('Collection 01')).not.toBeInTheDocument();
        fireEvent.mouseDown(screen.getByLabelText('Sort by'));
        fireEvent.click(screen.getByRole('option', { name: 'Name (A - Z)' }));
        await waitFor(() => expect(screen.getByText('Mouse cortex')).toBeInTheDocument());
        expect(get).toHaveBeenCalledTimes(1);
    });

    it('restores search state from the URL', async () => {
        renderPage(['/public-datasets/bossdb?bossdbsearch_search=mouse&bossdbsearch_pageSize=20']);
        await screen.findByText('Mouse cortex');
        expect(screen.queryByText('Collection 01')).not.toBeInTheDocument();
        expect(screen.getByPlaceholderText('Search BossDB collections')).toHaveValue('mouse');
    });
});
