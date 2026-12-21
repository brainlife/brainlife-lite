import { IPublicationDetail } from '@/domains/publication/Publication.model';
import { act, renderHook, waitFor } from '@testing-library/react';
import { AxiosError } from 'axios';
import usePublicationEdit, { PublicationEditApi, PublicationEditorSection } from './usePublicationEdit';

const mockNavigate = vi.fn();
const mockEnqueueSnackbar = vi.fn();
const mockUpdatePublication = vi.fn();

vi.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
}));

vi.mock('notistack', () => ({
    useSnackbar: () => ({ enqueueSnackbar: mockEnqueueSnackbar }),
}));

vi.mock('@/domains/publication/useUpdatePublicationById', () => ({
    default: () => ({ mutate: mockUpdatePublication, isPending: false }),
}));

function buildPublication(overrides: Partial<IPublicationDetail> = {}): IPublicationDetail {
    return {
        _id: 'publication-1',
        __v: 1,
        slug: 'sample-publication',
        name: 'Sample publication',
        desc: 'Short description',
        authors: [{ sub: 101 }],
        groups: [{ name: 'Group 1' }],
        ...overrides,
    };
}

async function renderReadyForm(
    publication: IPublicationDetail | undefined,
    activeSection: PublicationEditorSection = 'details'
) {
    const hook = renderHook(({ currentPublication, section }) => usePublicationEdit(currentPublication, section), {
        initialProps: { currentPublication: publication, section: activeSection },
    });

    if (publication) {
        await waitFor(() => {
            expect(hook.result.current).not.toBeNull();
        });
    }

    return { hook };
}

function getApi(hook: { result: { current: PublicationEditApi | null } }): PublicationEditApi {
    if (!hook.result.current) {
        throw new Error('Expected usePublicationEdit to be initialized');
    }
    return hook.result.current;
}

describe('usePublicationEdit', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('initialization', () => {
        it('returns null when publication is undefined', () => {
            const { result } = renderHook(() => usePublicationEdit(undefined, 'details'));
            expect(result.current).toBeNull();
        });

        it('initializes draft from the publication', async () => {
            const publication = buildPublication();
            const { hook } = await renderReadyForm(publication);

            expect(getApi(hook).draft).toEqual(publication);
            expect(getApi(hook).isDirty).toBe(false);
            expect(getApi(hook).detailsSaveIsBlocked).toBe(false);
        });

        it('has the draft on the first render', () => {
            const publication = buildPublication();
            const firstDrafts: Array<IPublicationDetail | undefined> = [];
            renderHook(() => {
                const api = usePublicationEdit(publication, 'details');
                firstDrafts.push(api?.draft);
                return api;
            });

            expect(firstDrafts[0]).toEqual(publication);
        });

        it('returns null again when the publication goes away', async () => {
            const { hook } = await renderReadyForm(buildPublication());

            act(() => {
                hook.rerender({ currentPublication: undefined, section: 'details' });
            });

            expect(hook.result.current).toBeNull();
        });

        it('keeps in-progress edits when the same version is refetched', async () => {
            const { hook } = await renderReadyForm(buildPublication());

            act(() => {
                getApi(hook).updatePublication({ ...getApi(hook).draft, name: 'Edited locally' });
            });

            act(() => {
                hook.rerender({
                    currentPublication: buildPublication({ name: 'Server name' }),
                    section: 'details',
                });
            });

            expect(getApi(hook).draft.name).toBe('Edited locally');
            expect(getApi(hook).isDirty).toBe(true);
        });

        it('re-initializes draft when the saved version changes', async () => {
            const { hook } = await renderReadyForm(buildPublication());

            act(() => {
                getApi(hook).updatePublication({ ...getApi(hook).draft, name: 'Edited locally' });
            });

            const replacement = buildPublication({ __v: 2, name: 'Saved on the server' });
            act(() => {
                hook.rerender({ currentPublication: replacement, section: 'details' });
            });

            await waitFor(() => {
                expect(getApi(hook).draft.name).toBe('Saved on the server');
                expect(getApi(hook).isDirty).toBe(false);
            });
        });
    });

    describe('handleCancel', () => {
        it('navigates to the publication and leaves the draft in place', async () => {
            const { hook } = await renderReadyForm(buildPublication());

            act(() => {
                getApi(hook).handleCancel();
            });
            expect(mockNavigate).toHaveBeenCalledWith('/publications/sample-publication');

            act(() => {
                getApi(hook).updatePublication({ ...getApi(hook).draft, name: 'Unsaved title' });
            });
            act(() => {
                getApi(hook).handleCancel();
            });

            expect(mockNavigate).toHaveBeenCalledTimes(2);
            expect(mockNavigate).toHaveBeenLastCalledWith('/publications/sample-publication');
            expect(getApi(hook).draft.name).toBe('Unsaved title');
            expect(getApi(hook).isDirty).toBe(true);
        });
    });

    describe('handleSubmit', () => {
        it('blocks a details save when title, subtitle, or authors are missing', async () => {
            const { hook } = await renderReadyForm(buildPublication({ name: '  ', authors: [] }));

            expect(getApi(hook).detailsSaveIsBlocked).toBe(true);

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdatePublication).not.toHaveBeenCalled();
        });

        it('saves trimmed details and clears the dirty flag', async () => {
            const { hook } = await renderReadyForm(buildPublication());
            mockUpdatePublication.mockImplementation((_changes, options) => options.onSuccess());

            act(() => {
                getApi(hook).updatePublication({
                    ...getApi(hook).draft,
                    name: '  Updated title  ',
                    desc: ' Updated subtitle ',
                    tags: ['mri'],
                });
            });
            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdatePublication).toHaveBeenCalledWith(
                expect.objectContaining({
                    _id: 'publication-1',
                    name: 'Updated title',
                    desc: 'Updated subtitle',
                    authors: ['101'],
                    tags: ['mri'],
                }),
                expect.objectContaining({ onSuccess: expect.any(Function), onError: expect.any(Function) })
            );
            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'success',
                message: 'Details saved',
            });
            expect(getApi(hook).isDirty).toBe(false);
        });

        it('saves appearance fields', async () => {
            const { hook } = await renderReadyForm(buildPublication(), 'appearance');

            act(() => {
                getApi(hook).updatePublication({
                    ...getApi(hook).draft,
                    slug: 'new-slug',
                    bannerImage: 'https://example.com/banner.jpg',
                    heroGradient: 'forest',
                });
            });
            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdatePublication).toHaveBeenCalledWith(
                {
                    _id: 'publication-1',
                    slug: 'new-slug',
                    bannerImage: 'https://example.com/banner.jpg',
                    heroGradient: 'forest',
                },
                expect.any(Object)
            );
        });

        it('normalizes group paths before saving', async () => {
            const { hook } = await renderReadyForm(buildPublication(), 'groups');

            act(() => {
                getApi(hook).updatePublication({
                    ...getApi(hook).draft,
                    groups: [
                        {
                            name: 'Renamed group',
                            selectedPaths: ['folder/file.txt', { key: 'other/', size: 12, isFolder: true }] as never,
                            subjects: [{ label: 'S1', paths: ['subj/a'] }],
                        },
                    ],
                });
            });
            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdatePublication).toHaveBeenCalledWith(
                {
                    _id: 'publication-1',
                    groups: [
                        {
                            name: 'Renamed group',
                            selectedPaths: [
                                { key: 'folder/file.txt', name: 'file.txt', size: 0, isFolder: false },
                                { key: 'other/', name: 'other', size: 12, isFolder: true },
                            ],
                            subjects: [
                                {
                                    label: 'S1',
                                    paths: [{ key: 'subj/a', name: 'a', size: 0, isFolder: false }],
                                },
                            ],
                        },
                    ],
                },
                expect.any(Object)
            );
        });

        it('stores a slug conflict and still reports the save error', async () => {
            const { hook } = await renderReadyForm(buildPublication(), 'appearance');
            const conflict = new AxiosError('Conflict');
            conflict.response = { status: 409, data: { message: 'Slug taken' } } as AxiosError['response'];
            mockUpdatePublication.mockImplementation((_changes, options) => options.onError(conflict));

            act(() => {
                getApi(hook).updatePublication({ ...getApi(hook).draft, slug: 'taken-slug' });
            });
            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(getApi(hook).slugError).toBe('Slug taken');
            expect(getApi(hook).isDirty).toBe(true);
            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'Slug taken',
            });

            act(() => {
                getApi(hook).clearSlugError();
            });
            expect(getApi(hook).slugError).toBeNull();
        });

        it('clears a slug conflict when a new saved version arrives', async () => {
            const { hook } = await renderReadyForm(buildPublication(), 'appearance');
            const conflict = new AxiosError('Conflict');
            conflict.response = { status: 409, data: { message: 'Slug taken' } } as AxiosError['response'];
            mockUpdatePublication.mockImplementation((_changes, options) => options.onError(conflict));
            act(() => {
                getApi(hook).handleSubmit();
            });
            expect(getApi(hook).slugError).toBe('Slug taken');

            act(() => {
                hook.rerender({ currentPublication: buildPublication({ __v: 2 }), section: 'appearance' });
            });

            expect(getApi(hook).slugError).toBeNull();
        });

        it('saves releases', async () => {
            const releases = [{ name: 'Release 1', desc: 'Notes', sets: [], gaarchives: [] }];
            const { hook } = await renderReadyForm(buildPublication({ releases }), 'releases');
            mockUpdatePublication.mockImplementation((_changes, options) => options.onSuccess());

            act(() => {
                getApi(hook).updatePublication({
                    ...getApi(hook).draft,
                    releases: [{ ...releases[0], name: 'Release 2' }],
                });
            });
            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdatePublication).toHaveBeenCalledWith(
                {
                    _id: 'publication-1',
                    releases: [{ ...releases[0], name: 'Release 2' }],
                },
                expect.any(Object)
            );
            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'success',
                message: 'Releases saved',
            });
        });

        it('does not submit releases when a name is missing', async () => {
            const { hook } = await renderReadyForm(
                buildPublication({ releases: [{ name: '', desc: '' }] }),
                'releases'
            );

            expect(getApi(hook).detailsSaveIsBlocked).toBe(true);

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdatePublication).not.toHaveBeenCalled();
        });
    });
});
