import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import themeMui from '@/themeMui';
import { IPublication } from '@models/Publication.model';
import MyPublications from './MyPublications';

const axiosGetMock = vi.hoisted(() => vi.fn());

vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => ({
        auth: {
            jwt: 'token',
            payload: { sub: 101 },
        },
    }),
}));

vi.mock('notistack', () => ({
    enqueueSnackbar: vi.fn(),
    useSnackbar: () => ({ enqueueSnackbar: vi.fn() }),
}));

vi.mock('@/axios.config', () => ({
    default: {
        get: axiosGetMock,
        interceptors: {
            request: { use: vi.fn() },
            response: { use: vi.fn() },
        },
    },
}));

const publications: IPublication[] = [
    {
        _id: 'pub-1',
        name: 'Alpha Study',
        desc: 'Structural imaging study',
        authors: ['101'],
        project: 'project-1',
        create_date: '2024-06-01',
        tags: ['neuro'],
    },
    {
        _id: 'pub-removed',
        name: 'Removed Study',
        authors: ['101'],
        removed: true,
    },
];

function isPublicationRequest(url: string) {
    return url.includes('pub') && !url.includes('profile');
}

function axiosResponse(url: string) {
    if (isPublicationRequest(url)) {
        return { data: { count: publications.length, pubs: publications } };
    }
    if (url.includes('profile')) {
        return { data: { count: 1, profiles: [{ sub: 101, fullname: 'Ada Author' }] } };
    }
    if (url.includes('project')) {
        return {
            data: {
                count: 1,
                projects: [
                    {
                        _id: 'project-1',
                        name: 'Project One',
                        user_id: '101',
                        admins: [],
                        members: [],
                        guests: [],
                    },
                ],
            },
        };
    }
    if (url.includes('datatype')) {
        return { data: { count: 0, datatypes: [] } };
    }
    if (url.includes('app')) {
        return { data: { count: 0, apps: [] } };
    }
    return { data: {} };
}

function renderMyPublications(initialEntry = '/publications?scope=mine') {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    function Wrapper({ children }: PropsWithChildren) {
        return (
            <QueryClientProvider client={queryClient}>
                <MemoryRouter initialEntries={[initialEntry]}>
                    <ThemeProvider theme={themeMui}>{children}</ThemeProvider>
                </MemoryRouter>
            </QueryClientProvider>
        );
    }

    return render(<MyPublications />, { wrapper: Wrapper });
}

beforeEach(() => {
    axiosGetMock.mockImplementation((url: string) => Promise.resolve(axiosResponse(url)));
});

describe('MyPublications', () => {
    it('lists publications for the signed-in user and hides removed ones', async () => {
        renderMyPublications();

        expect(await screen.findByRole('link', { name: 'Alpha Study' })).toHaveAttribute('href', '/publications/pub-1');
        expect(screen.getByText('Structural imaging study')).toBeInTheDocument();
        expect(screen.getByText('1 publication')).toBeInTheDocument();
        expect(screen.queryByText('Removed Study')).not.toBeInTheDocument();

        await waitFor(() => {
            const publicationRequest = axiosGetMock.mock.calls.find(([url]) => isPublicationRequest(String(url)));
            expect(publicationRequest).toBeTruthy();
            expect(JSON.parse(publicationRequest![1].params.find)).toEqual({
                $or: [{ authors: '101' }, { contributors: '101' }, { user_id: '101' }],
            });
        });
    });

    it('shows an empty state when the user has no publications', async () => {
        axiosGetMock.mockImplementation((url: string) =>
            Promise.resolve(isPublicationRequest(url) ? { data: { count: 0, pubs: [] } } : axiosResponse(url))
        );

        renderMyPublications();

        expect(await screen.findByText('You do not have any publications yet.')).toBeInTheDocument();
    });

    it('opens the create modal from the new publication action', async () => {
        renderMyPublications('/publications?scope=mine&new=true');

        expect(await screen.findByRole('dialog')).toHaveTextContent('Create publication');
        expect(screen.getByRole('textbox', { name: 'Title' })).toBeRequired();
        expect(screen.getByRole('textbox', { name: 'Description' })).toBeRequired();
        expect(screen.getByRole('combobox', { name: 'Authors' })).toBeInTheDocument();
        expect(screen.getByRole('combobox', { name: 'Linked project' })).toBeRequired();
        expect(screen.getByRole('button', { name: 'Create publication' })).toBeDisabled();
    });

    it('shows an error when publications fail to load', async () => {
        axiosGetMock.mockImplementation((url: string) =>
            isPublicationRequest(url) ? Promise.reject(new Error('nope')) : Promise.resolve(axiosResponse(url))
        );

        renderMyPublications();

        expect(await screen.findByRole('alert')).toHaveTextContent('There was an error loading publications');
    });
});
