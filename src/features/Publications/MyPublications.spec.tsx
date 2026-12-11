import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import themeMui from '@/themeMui';
import { IPublication } from '@/domains/publication/Publication.model';
import MyPublications from './MyPublications';

const axiosGetMock = vi.hoisted(() => vi.fn());

const authState = vi.hoisted(() => ({ sub: 101 as number | undefined }));

vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => ({
        auth: {
            jwt: 'token',
            payload: { sub: authState.sub },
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
    authState.sub = 101;
    axiosGetMock.mockClear();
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

    it('opens the create modal from the page header button', async () => {
        renderMyPublications();

        fireEvent.click(await screen.findByRole('button', { name: 'Publication' }));

        expect(await screen.findByRole('dialog')).toHaveTextContent('Create publication');
    });

    it('keeps the create button available when the user has no publications', async () => {
        axiosGetMock.mockImplementation((url: string) =>
            Promise.resolve(isPublicationRequest(url) ? { data: { count: 0, pubs: [] } } : axiosResponse(url))
        );

        renderMyPublications();

        expect(await screen.findByText('You do not have any publications yet.')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Publication' })).toBeInTheDocument();
    });

    it('makes no publications request when nobody is signed in', async () => {
        authState.sub = undefined;

        renderMyPublications();

        expect(await screen.findByText('You do not have any publications yet.')).toBeInTheDocument();
        expect(axiosGetMock.mock.calls.filter(([url]) => isPublicationRequest(String(url)))).toHaveLength(0);
    });

    it('shows an error when publications fail to load', async () => {
        axiosGetMock.mockImplementation((url: string) =>
            isPublicationRequest(url) ? Promise.reject(new Error('nope')) : Promise.resolve(axiosResponse(url))
        );

        renderMyPublications();

        expect(await screen.findByRole('alert')).toHaveTextContent('There was an error loading publications');
    });

    describe('search and filters', () => {
        const alpha: IPublication = {
            _id: 'pub-1',
            name: 'Alpha Study',
            desc: 'Structural imaging study',
            authors: ['101'],
            project: 'project-1',
            create_date: '2024-06-01',
            tags: ['neuro'],
        };
        const beta: IPublication = {
            _id: 'pub-2',
            name: 'Beta Analysis',
            desc: 'Functional connectivity',
            authors: ['101'],
            project: 'project-1',
            create_date: '2024-01-01',
            tags: ['connectivity'],
        };

        function respondWithPublications(ownPublications: IPublication[]) {
            axiosGetMock.mockImplementation((url: string) =>
                Promise.resolve(
                    isPublicationRequest(url)
                        ? { data: { count: ownPublications.length, pubs: ownPublications } }
                        : axiosResponse(url)
                )
            );
        }

        it('narrows the list to publications matching the title or description search', async () => {
            respondWithPublications([alpha, beta]);
            renderMyPublications();
            expect(await screen.findByRole('link', { name: 'Alpha Study' })).toBeInTheDocument();
            expect(screen.getByRole('link', { name: 'Beta Analysis' })).toBeInTheDocument();

            fireEvent.change(screen.getByPlaceholderText('Search by title or description...'), {
                target: { value: 'connectivity' },
            });

            await waitFor(() => {
                expect(screen.queryByRole('link', { name: 'Alpha Study' })).not.toBeInTheDocument();
            });
            expect(screen.getByRole('link', { name: 'Beta Analysis' })).toBeInTheDocument();
        });

        it("shows how many of the user's publications match the filters", async () => {
            respondWithPublications([alpha, beta]);
            renderMyPublications();
            expect(await screen.findByText('2 publications')).toBeInTheDocument();

            fireEvent.change(screen.getByPlaceholderText('Search by title or description...'), {
                target: { value: 'connectivity' },
            });

            expect(await screen.findByText('Showing 1 of 2 publications')).toBeInTheDocument();
        });

        it('filters by a selected tag', async () => {
            respondWithPublications([alpha, beta]);
            renderMyPublications();
            expect(await screen.findByRole('link', { name: 'Alpha Study' })).toBeInTheDocument();

            fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Tags' }));
            fireEvent.click(await screen.findByRole('option', { name: 'connectivity' }));

            await waitFor(() => {
                expect(screen.queryByRole('link', { name: 'Alpha Study' })).not.toBeInTheDocument();
            });
            expect(screen.getByRole('link', { name: 'Beta Analysis' })).toBeInTheDocument();
        });

        it('keeps the filters visible and explains when nothing matches', async () => {
            respondWithPublications([alpha, beta]);
            renderMyPublications();
            expect(await screen.findByRole('link', { name: 'Alpha Study' })).toBeInTheDocument();

            fireEvent.change(screen.getByPlaceholderText('Search by title or description...'), {
                target: { value: 'no such publication' },
            });

            expect(
                await screen.findByText('No publications match your search. Try adjusting your filters.')
            ).toBeInTheDocument();
            expect(screen.getByPlaceholderText('Search by title or description...')).toBeInTheDocument();
            expect(screen.queryByText('You do not have any publications yet.')).not.toBeInTheDocument();
        });

        it('restores the full list when filters are cleared', async () => {
            respondWithPublications([alpha, beta]);
            renderMyPublications();
            expect(await screen.findByRole('link', { name: 'Alpha Study' })).toBeInTheDocument();

            fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Tags' }));
            fireEvent.click(await screen.findByRole('option', { name: 'connectivity' }));
            await waitFor(() => {
                expect(screen.queryByRole('link', { name: 'Alpha Study' })).not.toBeInTheDocument();
            });
            fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

            expect(await screen.findByRole('link', { name: 'Alpha Study' })).toBeInTheDocument();
            expect(screen.getByRole('link', { name: 'Beta Analysis' })).toBeInTheDocument();
            expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();
        });

        it('sorts newest first by default and alphabetically on request', async () => {
            const zeta: IPublication = { ...alpha, _id: 'pub-3', name: 'Zeta Review', create_date: '2025-01-01' };
            respondWithPublications([alpha, beta, zeta]);
            renderMyPublications();
            const titles = () =>
                screen
                    .getAllByRole('link', { name: /Alpha Study|Beta Analysis|Zeta Review/ })
                    .map((link) => link.textContent);
            await screen.findByRole('link', { name: 'Zeta Review' });
            expect(titles()).toEqual(['Zeta Review', 'Alpha Study', 'Beta Analysis']);

            fireEvent.click(screen.getByRole('button', { name: 'Newest' }));
            fireEvent.click(await screen.findByRole('menuitem', { name: /A–Z/ }));

            await waitFor(() => {
                expect(titles()).toEqual(['Alpha Study', 'Beta Analysis', 'Zeta Review']);
            });
        });

        it("only ever requests the signed-in user's publications, never the public list", async () => {
            respondWithPublications([alpha, beta]);
            renderMyPublications();
            await screen.findByRole('link', { name: 'Alpha Study' });

            const publicationRequests = axiosGetMock.mock.calls.filter(([url]) => isPublicationRequest(String(url)));
            expect(publicationRequests.length).toBeGreaterThan(0);
            publicationRequests.forEach(([, config]) => {
                expect(JSON.parse(config.params.find)).toEqual({
                    $or: [{ authors: '101' }, { contributors: '101' }, { user_id: '101' }],
                });
            });
        });
    });
});
