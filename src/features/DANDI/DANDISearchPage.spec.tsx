import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import theme from '@/themeMui';
import DANDISearchPage from './DANDISearchPage';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));
const get = vi.mocked(axios.get);
const response = (identifier: string, name: string) => ({
    data: {
        count: 40,
        next: null,
        previous: null,
        results: [{ identifier, contact_person: 'Researcher', draft_version: { name, asset_count: 2, size: 10 } }],
    },
});

function renderPage(client = new QueryClient({ defaultOptions: { queries: { retry: false } } })) {
    return {
        client,
        ...render(
            <MemoryRouter>
                <ThemeProvider theme={theme}>
                    <QueryClientProvider client={client}>
                        <DANDISearchPage />
                    </QueryClientProvider>
                </ThemeProvider>
            </MemoryRouter>
        ),
    };
}

describe('DANDI archive loading', () => {
    beforeEach(() => {
        get.mockReset();
        window.scrollTo = vi.fn();
    });

    it('requests only 20 datasets and reuses cached results on return', async () => {
        get.mockResolvedValue(response('000001', 'First dataset'));
        const { client, unmount } = renderPage();
        await screen.findByText('First dataset');
        const url = new URL(String(get.mock.calls[0][0]));
        expect(url.searchParams.get('page_size')).toBe('20');
        expect(url.searchParams.get('draft')).toBe('true');
        expect(url.searchParams.get('page')).toBe('1');
        expect(url.searchParams.get('ordering')).toBe('id');
        unmount();
        renderPage(client);
        expect(screen.getByText('First dataset')).toBeInTheDocument();
        expect(get).toHaveBeenCalledTimes(1);
    });

    it('keeps rows visible while paging and searches on the server from page one', async () => {
        get.mockResolvedValueOnce(response('000001', 'First dataset'));
        renderPage();
        await screen.findByText('First dataset');
        let resolvePage!: (value: ReturnType<typeof response>) => void;
        const pendingPage = new Promise<ReturnType<typeof response>>((resolve) => {
            resolvePage = resolve;
        });
        get.mockReturnValueOnce(pendingPage);
        fireEvent.click(screen.getByRole('button', { name: 'Go to page 2' }));
        await waitFor(() => expect(get).toHaveBeenCalledTimes(2));
        expect(screen.getByText('First dataset')).toBeInTheDocument();
        expect(new URL(String(get.mock.calls[1][0])).searchParams.get('page')).toBe('2');
        resolvePage(response('000002', 'Second dataset'));
        await screen.findByText('Second dataset');
        get.mockResolvedValue(response('000003', 'Search result'));
        fireEvent.change(screen.getByPlaceholderText('Search DANDI datasets'), { target: { value: 'brain' } });
        await screen.findByText('Search result');
        const url = new URL(String(get.mock.calls[2][0]));
        expect(url.searchParams.get('search')).toBe('brain');
        expect(url.searchParams.get('page')).toBe('1');
    });

    it('re-fetches from page one when sort changes', async () => {
        get.mockResolvedValueOnce(response('000001', 'First dataset'));
        renderPage();
        await screen.findByText('First dataset');
        get.mockResolvedValueOnce(response('000002', 'Second dataset'));
        fireEvent.click(screen.getByRole('button', { name: 'Go to page 2' }));
        await screen.findByText('Second dataset');
        get.mockResolvedValue(response('000010', 'Recently modified'));
        fireEvent.mouseDown(screen.getByLabelText('Sort by'));
        fireEvent.click(screen.getByRole('option', { name: 'Recently modified' }));
        await screen.findByText('Recently modified');
        const url = new URL(String(get.mock.calls.at(-1)?.[0]));
        expect(url.searchParams.get('ordering')).toBe('-modified');
        expect(url.searchParams.get('page')).toBe('1');
    });
});
