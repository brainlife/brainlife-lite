import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePublicationPagePub2 } from './usePublicationPagePub2';

const { enqueueSnackbar, auth, projectPrivilegesSpy } = vi.hoisted(() => ({
    enqueueSnackbar: vi.fn(),
    auth: { payload: { sub: 'user-1' as string | undefined } },
    projectPrivilegesSpy: vi.fn<(...args: unknown[]) => { canEdit: boolean }>(() => ({ canEdit: true })),
}));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar }) }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth }) }));
vi.mock('@/domains/project/useProjectPrivileges', () => ({
    default: (...args: unknown[]) => projectPrivilegesSpy(...args),
}));

const publication = {
    _id: 'pub-1',
    name: 'A study',
    groups: [
        { name: 'Removed', removed: true },
        {
            name: 'First',
            authors: ['Ada', { name: 'Bo' }],
            viewerLinks: [{ title: 'one' }, { title: 'two', url: 'https://v' }],
            subjects: [{ label: 'S1', paths: ['a'] }],
        },
        { name: 'Second', visualizations: [{ url: 'https://img' }] },
    ],
} as never;

const publicationWithImagesAndViewers = {
    _id: 'pub-both',
    name: 'Both',
    groups: [
        {
            name: 'Both',
            visualizations: [{ url: 'https://img' }],
            viewerLinks: [{ title: 'viewer', url: 'https://v' }],
        },
    ],
} as never;

describe('usePublicationPagePub2', () => {
    afterEach(() => vi.unstubAllGlobals());

    beforeEach(() => {
        enqueueSnackbar.mockReset();
        projectPrivilegesSpy.mockClear();
        auth.payload.sub = 'user-1';
    });

    it('hides removed groups and links back to the public list for non-owners', () => {
        const { result } = renderHook(() => usePublicationPagePub2(publication, 'project-1'));
        expect(result.current.groups.map((group) => group.name)).toEqual(['First', 'Second']);
        expect(result.current.isOwner).toBe(false);
        expect(result.current.publicationsListPath).toBe('/publications?scope=public');
        expect(result.current.canEdit).toBe(true);
    });

    it('treats a listed author as owner', () => {
        const { result } = renderHook(() =>
            usePublicationPagePub2({ ...(publication as object), authors: ['user-1'] } as never)
        );
        expect(result.current.publicationsListPath).toBe('/publications?scope=mine');
    });

    it('builds the citation from the current group authors', () => {
        const { result } = renderHook(() => usePublicationPagePub2(publication));
        expect(result.current.apaCitation).toBe('Ada, & Bo (n.d.). A study.');
    });

    it('opens the first viewer tab when the group has only viewer links, and resets on group change', () => {
        const { result } = renderHook(() => usePublicationPagePub2(publication));
        expect(result.current.activeVizTab).toBe('viewer-1');
        expect(result.current.activatedViewerTabs).toEqual({ '0-1': true });
        expect(result.current.groupPaths).toEqual(['a']);

        act(() => result.current.handleReadmeToggle());
        act(() => result.current.handleGroupTabSelect(1));

        expect(result.current.readmeExpanded).toBe(false);
        expect(result.current.activeVizTab).toBe('images');
        expect(result.current.hasImageVisualizations).toBe(true);
    });

    it('shows an error snackbar when copying the citation fails', async () => {
        vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('no')) } });
        const { result } = renderHook(() => usePublicationPagePub2(publication));

        await act(() => result.current.handleCopyCitation());

        expect(enqueueSnackbar).toHaveBeenCalledWith('Unable to copy citation to clipboard', { variant: 'error' });
    });

    it('toggles the readme and usage notes', () => {
        const { result } = renderHook(() => usePublicationPagePub2(publication));
        act(() => result.current.handleReadmeToggle());
        act(() => result.current.handleUsageNotesToggle());
        expect(result.current.readmeExpanded).toBe(true);
        expect(result.current.usageNotesExpanded).toBe(true);
        act(() => result.current.handleReadmeToggle());
        expect(result.current.readmeExpanded).toBe(false);
    });

    it('selects a subject and a viz tab', () => {
        const { result } = renderHook(() => usePublicationPagePub2(publication));
        act(() => result.current.handleSubjectSelect(2));
        act(() => result.current.handleVizTabSelect('images'));
        expect(result.current.activeSubjectView).toBe(2);
        expect(result.current.activeVizTab).toBe('images');
    });

    it('clears the playlist error when a video is chosen', () => {
        const { result } = renderHook(() => usePublicationPagePub2(publication));
        act(() => result.current.handlePlaylistVideoError());
        expect(result.current.playlistVideoError).toBe(true);
        act(() => result.current.handlePlaylistVideoSelect(1));
        expect(result.current.activePlaylistVideoIndex).toBe(1);
        expect(result.current.playlistVideoError).toBe(false);
    });

    it('remembers which viewer tabs and interactive viewers were activated', () => {
        const { result } = renderHook(() => usePublicationPagePub2(publication));
        act(() => result.current.handleViewerTabActivate('0-3'));
        act(() => result.current.handleInteractiveViewerActivate('0-4'));
        expect(result.current.activatedViewerTabs['0-3']).toBe(true);
        expect(result.current.ivizActivated).toEqual({ '0-4': true });
    });

    it('asks for edit rights on the resolved project as the signed-in user', () => {
        renderHook(() => usePublicationPagePub2(publication, 'project-1'));
        expect(projectPrivilegesSpy).toHaveBeenCalledWith('project-1', 'user-1');
    });

    it('treats a contributor or the creator as owner', () => {
        const asContributor = renderHook(() =>
            usePublicationPagePub2({ ...(publication as object), contributors: [{ sub: 'user-1' }] } as never)
        );
        expect(asContributor.result.current.isOwner).toBe(true);
        const asCreator = renderHook(() =>
            usePublicationPagePub2({ ...(publication as object), user_id: 'user-1' } as never)
        );
        expect(asCreator.result.current.isOwner).toBe(true);
    });

    it('adds the year and DOI to the citation and formats the create date', () => {
        const createDate = '2024-06-15T12:00:00Z';
        const { result } = renderHook(() =>
            usePublicationPagePub2({ ...(publication as object), create_date: createDate, doi: '10.1/x' } as never)
        );
        expect(result.current.apaCitation).toBe('Ada, & Bo (2024). A study. https://doi.org/10.1/x');
        expect(result.current.formattedCreateDate).toBe(new Date(createDate).toLocaleDateString());
    });

    it('works out which kinds of visualization the current group has', () => {
        const mixedPublication = {
            _id: 'pub-3',
            groups: [
                { name: 'Viewers only', viewerLinks: [{ title: 'v', url: 'https://v' }] },
                { name: 'Untitled images', visualizations: [{}], interactiveVisualizations: [{ viewer: '' }] },
                { name: 'Interactive', interactiveVisualizations: [{ viewer: '' }, { viewer: 'neuroglancer' }] },
            ],
        };
        const { result } = renderHook(() => usePublicationPagePub2(mixedPublication as never));
        expect(result.current.hasVizContent).toBe(true);
        expect(result.current.hasImageVisualizations).toBe(false);

        act(() => result.current.handleGroupTabSelect(1));
        expect(result.current.hasVizContent).toBe(false);
        expect(result.current.hasInteractiveVisualizations).toBe(false);

        act(() => result.current.handleGroupTabSelect(2));
        expect(result.current.hasInteractiveVisualizations).toBe(true);
    });

    it('resets page state when a different publication is shown', () => {
        const otherPublication = {
            _id: 'pub-2',
            name: 'Other',
            groups: [{ name: 'G', visualizations: [{ url: 'x' }] }],
        };
        const { result, rerender } = renderHook(({ shown }) => usePublicationPagePub2(shown as never), {
            initialProps: { shown: publication as unknown },
        });
        act(() => result.current.handleReadmeToggle());
        act(() => result.current.handleViewerTabActivate('0-3'));
        act(() => result.current.handleInteractiveViewerActivate('0-4'));

        rerender({ shown: otherPublication });

        expect(result.current.readmeExpanded).toBe(false);
        expect(result.current.activatedViewerTabs).toEqual({});
        expect(result.current.ivizActivated).toEqual({});
    });

    it('goes back to the first group when a different publication is shown', () => {
        const { result, rerender } = renderHook(({ shown }) => usePublicationPagePub2(shown as never), {
            initialProps: { shown: publication as unknown },
        });
        act(() => result.current.handleGroupTabSelect(1));

        rerender({ shown: { ...(publication as object), _id: 'pub-2' } });

        expect(result.current.activeGroupTab).toBe(0);
    });

    it('resets the subject, usage notes and playlist when the group changes', () => {
        const { result } = renderHook(() => usePublicationPagePub2(publication));
        act(() => result.current.handleSubjectSelect(2));
        act(() => result.current.handleUsageNotesToggle());
        act(() => result.current.handlePlaylistVideoSelect(3));

        act(() => result.current.handleGroupTabSelect(1));

        expect(result.current.activeSubjectView).toBe(0);
        expect(result.current.usageNotesExpanded).toBe(false);
        expect(result.current.activePlaylistVideoIndex).toBe(0);
    });

    it('toggles the usage notes back closed', () => {
        const { result } = renderHook(() => usePublicationPagePub2(publication));
        act(() => result.current.handleUsageNotesToggle());
        act(() => result.current.handleUsageNotesToggle());
        expect(result.current.usageNotesExpanded).toBe(false);
    });

    it('keeps earlier activated viewers when another one is activated', () => {
        const { result } = renderHook(() => usePublicationPagePub2(publication));
        act(() => result.current.handleViewerTabActivate('0-3'));
        act(() => result.current.handleViewerTabActivate('0-5'));
        act(() => result.current.handleInteractiveViewerActivate('0-4'));
        act(() => result.current.handleInteractiveViewerActivate('0-6'));
        expect(result.current.activatedViewerTabs).toEqual({ '0-1': true, '0-3': true, '0-5': true });
        expect(result.current.ivizActivated).toEqual({ '0-4': true, '0-6': true });
    });

    it('keeps the picked viz tab when the same publication is refetched, and resets it when the group changes', () => {
        const { result, rerender } = renderHook(({ shown }) => usePublicationPagePub2(shown as never), {
            initialProps: { shown: publication as unknown },
        });
        act(() => result.current.handleVizTabSelect('images'));

        rerender({ shown: structuredClone(publication) });
        expect(result.current.activeVizTab).toBe('images');

        act(() => result.current.handleGroupTabSelect(1));
        act(() => result.current.handleGroupTabSelect(0));
        expect(result.current.activeVizTab).toBe('viewer-1');

        act(() => result.current.handleVizTabSelect('images'));
        rerender({ shown: { ...structuredClone(publication as object), _id: 'pub-2' } });
        expect(result.current.activeVizTab).toBe('viewer-1');
    });

    it('keeps the first viewer loaded after another tab is chosen, and opens it again on return to its group', () => {
        const { result } = renderHook(() => usePublicationPagePub2(publication));
        act(() => result.current.handleVizTabSelect('images'));
        expect(result.current.activeVizTab).toBe('images');
        expect(result.current.activatedViewerTabs).toEqual({ '0-1': true });

        act(() => result.current.handleGroupTabSelect(1));
        act(() => result.current.handleGroupTabSelect(0));

        expect(result.current.activeVizTab).toBe('viewer-1');
    });

    it('keeps the current view when the active group tab is chosen again', () => {
        const { result } = renderHook(() => usePublicationPagePub2(publication));
        act(() => result.current.handleVizTabSelect('images'));
        act(() => result.current.handleReadmeToggle());

        act(() => result.current.handleGroupTabSelect(0));

        expect(result.current.activeVizTab).toBe('images');
        expect(result.current.readmeExpanded).toBe(true);
    });

    it('opens the images tab, not a viewer, when a group has both images and viewer links', () => {
        const { result } = renderHook(() => usePublicationPagePub2(publicationWithImagesAndViewers));

        expect(result.current.activeVizTab).toBe('images');
        expect(result.current.activatedViewerTabs).toEqual({});
    });
});
