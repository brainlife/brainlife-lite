import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import themeMui from '@/app/theme';
import { IPublication } from '@/domains/publication/Publication.model';
import PublicPublications from './PublicPublications';

const axiosGetMock = vi.hoisted(() => vi.fn());

vi.mock('@/app/axios.config', () => ({
    default: {
        get: axiosGetMock,
        interceptors: {
            request: { use: vi.fn() },
            response: { use: vi.fn() },
        },
    },
}));

function respondWithPublications(publications: IPublication[]) {
    axiosGetMock.mockImplementation((url: string) => {
        if (url.includes('pub') && !url.includes('profile')) {
            return Promise.resolve({ data: { count: publications.length, pubs: publications } });
        }
        if (url.includes('profile')) return Promise.resolve({ data: { count: 0, profiles: [] } });
        if (url.includes('project')) return Promise.resolve({ data: { count: 0, projects: [] } });
        if (url.includes('datatype')) return Promise.resolve({ data: { count: 0, datatypes: [] } });
        if (url.includes('app')) return Promise.resolve({ data: { count: 0, apps: [] } });
        return Promise.resolve({ data: {} });
    });
}

function renderPublicPublications() {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    function Wrapper({ children }: PropsWithChildren) {
        return (
            <QueryClientProvider client={queryClient}>
                <MemoryRouter initialEntries={['/publications?scope=public']}>
                    <ThemeProvider theme={themeMui}>{children}</ThemeProvider>
                </MemoryRouter>
            </QueryClientProvider>
        );
    }

    return render(<PublicPublications />, { wrapper: Wrapper });
}

beforeEach(() => {
    axiosGetMock.mockReset();
});

describe('PublicPublications', () => {
    it('lists the non-removed publications', async () => {
        respondWithPublications([
            { _id: 'pub-1', name: 'Alpha Study', authors: [], create_date: '2024-06-01' },
            { _id: 'pub-removed', name: 'Removed Study', authors: [], removed: true },
        ]);

        renderPublicPublications();

        expect(await screen.findByRole('link', { name: 'Alpha Study' })).toBeInTheDocument();
        expect(screen.queryByText('Removed Study')).not.toBeInTheDocument();
        expect(screen.getByText('1 publication')).toBeInTheDocument();
    });

    it('shows the empty message when every publication is removed', async () => {
        respondWithPublications([{ _id: 'pub-removed', name: 'Removed Study', authors: [], removed: true }]);

        renderPublicPublications();

        expect(await screen.findByText('No publications are available yet.')).toBeInTheDocument();
        expect(
            screen.queryByText('No publications match your search. Try adjusting your filters.')
        ).not.toBeInTheDocument();
    });
});
