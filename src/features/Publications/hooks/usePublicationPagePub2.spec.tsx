import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePublicationPagePub2 } from './usePublicationPagePub2';

const { enqueueSnackbar, auth } = vi.hoisted(() => ({
    enqueueSnackbar: vi.fn(),
    auth: { payload: { sub: 'user-1' as string | undefined } },
}));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar }) }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth }) }));
vi.mock('@/domains/project/useProjectPrivileges', () => ({ default: () => ({ canEdit: true }) }));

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

describe('usePublicationPagePub2', () => {
    afterEach(() => vi.unstubAllGlobals());

    beforeEach(() => {
        enqueueSnackbar.mockReset();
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
});
