import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AxiosError } from 'axios';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import theme from '@/app/theme';
import EmberSearchPage from './EmberSearchPage';

const get = vi.hoisted(() => vi.fn());
vi.mock('axios', async (importOriginal) => {
    const actual = await importOriginal<typeof import('axios')>();
    return { ...actual, default: { ...actual.default, get } };
});
const response = (identifier: string, name: string) => ({
    data: {
        count: 140,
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
                        <EmberSearchPage />
                    </QueryClientProvider>
                </ThemeProvider>
            </MemoryRouter>
        ),
    };
}

describe('EMBER archive loading', () => {
    beforeEach(() => {
        get.mockReset();
        window.scrollTo = vi.fn();
    });

    it('requests only 10 datasets and reuses cached results on return', async () => {
        get.mockResolvedValue(response('000001', 'First dataset'));
        const { client, unmount } = renderPage();
        await screen.findByText('First dataset');
        const url = new URL(String(get.mock.calls[0][0]));
        expect(url.searchParams.get('page_size')).toBe('10');
        expect(url.searchParams.get('draft')).toBe('true');
        expect(url.searchParams.get('page')).toBe('1');
        expect(url.searchParams.get('ordering')).toBe('-modified');
        unmount();
        renderPage(client);
        expect(screen.getByText('First dataset')).toBeInTheDocument();
        expect(get).toHaveBeenCalledTimes(1);
    });

    it('can reach datasets beyond the first 100', async () => {
        get.mockResolvedValueOnce(response('000001', 'First dataset'));
        renderPage();
        await screen.findByText('First dataset');
        get.mockResolvedValueOnce(response('000121', 'Later dataset'));
        fireEvent.click(screen.getAllByRole('button', { name: 'Go to page 14' })[0]);
        await screen.findByText('Later dataset');
        expect(new URL(String(get.mock.calls[1][0])).searchParams.get('page')).toBe('14');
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
        fireEvent.click(screen.getAllByRole('button', { name: 'Go to page 2' })[0]);
        await waitFor(() => expect(get).toHaveBeenCalledTimes(2));
        expect(screen.getByText('First dataset')).toBeInTheDocument();
        expect(new URL(String(get.mock.calls[1][0])).searchParams.get('page')).toBe('2');
        resolvePage(response('000002', 'Second dataset'));
        await screen.findByText('Second dataset');
        get.mockResolvedValue(response('000003', 'Search result'));
        fireEvent.change(screen.getByPlaceholderText('Search EMBER datasets'), { target: { value: 'brain' } });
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
        fireEvent.click(screen.getAllByRole('button', { name: 'Go to page 2' })[0]);
        await screen.findByText('Second dataset');
        get.mockResolvedValue(response('000010', 'Named dataset'));
        fireEvent.mouseDown(screen.getByLabelText('Sort by'));
        fireEvent.click(screen.getByRole('option', { name: 'Name (A - Z)' }));
        await screen.findByText('Named dataset');
        const url = new URL(String(get.mock.calls.at(-1)?.[0]));
        expect(url.searchParams.get('ordering')).toBe('name');
        expect(url.searchParams.get('page')).toBe('1');
    });

    it('shows the error alert when the archive request fails', async () => {
        get.mockRejectedValue(new AxiosError('Network Error', 'ERR_NETWORK'));
        renderPage();
        expect(
            await screen.findByText('There was an error loading EMBER datasets. Please try again.')
        ).toBeInTheDocument();
    });
});
