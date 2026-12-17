import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { OmeZarrDisplayMetadata } from '@/lib/omeZarrMetadata.utils';
import useDatasetViewerFrames from './useDatasetViewerFrames';

const metadata: OmeZarrDisplayMetadata = {
    axes: ['c', 'z', 'y', 'x'],
    shape: [2, 10, 20, 30],
    position: [15, 10, 5],
    primaryArrayPath: '0',
    multiscaleValid: true,
    invalidScaleLevels: [],
    spatialDimensions: 3,
    channelAxis: 'c',
    channelOrigin: 0,
    channelCount: 2,
    recommendedLayout: 'xy',
    hasPublisherDisplaySettings: false,
    rgbLike: false,
    channels: [
        { index: 0, label: 'DAPI', color: '#0000ff', active: true },
        { index: 1, label: 'GFP', color: '#00ff00', active: false },
    ],
};

describe('useDatasetViewerFrames', () => {
    it('merges frame updates into the existing frame', () => {
        const { result } = renderHook(() => useDatasetViewerFrames('Papaya'));

        act(() => result.current.setViewerFrameState('a', { loading: true, error: null }));
        expect(result.current.viewerFrames.a).toMatchObject({ loading: true, error: null });

        act(() => result.current.setViewerFrameState('a', { path: 'https://viewer', loading: false }));
        act(() => result.current.handlePanelFrameLoad('a'));
        expect(result.current.viewerFrames.a).toMatchObject({ path: 'https://viewer', loading: false, error: null });
    });

    it("keeps main's behavior: a frame update drops directAws", () => {
        const { result } = renderHook(() => useDatasetViewerFrames('HTML Viewer'));
        act(() =>
            result.current.setViewerFrameState('a', {
                directAws: { taskId: 'task', mode: 'html' },
                loading: false,
                error: null,
            })
        );
        expect(result.current.viewerFrames.a.directAws).toEqual({ taskId: 'task', mode: 'html' });

        act(() => result.current.handlePanelFrameLoad('a'));

        expect(result.current.viewerFrames.a.directAws).toBeUndefined();
    });

    it('records a frame load error with the viewer name', () => {
        const { result } = renderHook(() => useDatasetViewerFrames('Papaya'));

        act(() => result.current.handlePanelFrameError('a'));

        expect(result.current.viewerFrames.a).toMatchObject({
            loading: false,
            error: 'Viewer failed to load (Papaya). Try again or open in a new window.',
        });
    });

    it('updates and resets the OME-Zarr display of the frame whose menu is open', () => {
        const { result } = renderHook(() => useDatasetViewerFrames('Neuroglancer'));
        const anchor = document.createElement('button');
        act(() =>
            result.current.setViewerFrameState('a', {
                path: 'https://ng/old',
                omeZarr: {
                    source: 'https://bucket.s3.amazonaws.com/img.zarr/',
                    metadata,
                    display: { mode: 'single', channelIndex: 0, useRecommendedContrast: false },
                },
                loading: false,
                error: null,
            })
        );

        act(() => result.current.handleOmeZarrDisplayChange({ mode: 'composite' }));
        expect(result.current.viewerFrames.a.omeZarr?.display.mode).toBe('single');

        act(() => result.current.handleDisplayMenuOpen('a', anchor));
        expect(result.current.displayMenuAnchor).toBe(anchor);
        expect(result.current.displayMenuFrame).toBe(result.current.viewerFrames.a);

        act(() => result.current.handleOmeZarrDisplayChange({ mode: 'composite' }));
        expect(result.current.viewerFrames.a.omeZarr?.display.mode).toBe('composite');
        expect(result.current.viewerFrames.a.reloadToken).toBe(1);

        act(() => result.current.handleOmeZarrContrastReset());
        expect(result.current.viewerFrames.a.reloadToken).toBe(2);
        expect(result.current.displayMenuAnchor).toBeNull();
    });

    it('closes the display menu', () => {
        const { result } = renderHook(() => useDatasetViewerFrames('Neuroglancer'));
        act(() => result.current.handleDisplayMenuOpen('a', document.createElement('button')));

        act(() => result.current.handleDisplayMenuClose());

        expect(result.current.displayMenuAnchor).toBeNull();
    });

    it('starts a new frame with loading off and no error', () => {
        const { result } = renderHook(() => useDatasetViewerFrames('Papaya'));

        act(() => result.current.setViewerFrameState('a', { path: 'https://viewer' }));

        expect(result.current.viewerFrames.a).toEqual({
            path: 'https://viewer',
            directNiiVue: undefined,
            directTiff: undefined,
            directJson: undefined,
            omeZarr: undefined,
            reloadToken: undefined,
            loading: false,
            error: null,
        });
    });

    it('clears loading when a panel frame loads', () => {
        const { result } = renderHook(() => useDatasetViewerFrames('Papaya'));
        act(() => result.current.setViewerFrameState('a', { path: 'https://viewer', loading: true, error: null }));

        act(() => result.current.handlePanelFrameLoad('a'));

        expect(result.current.viewerFrames.a.loading).toBe(false);
    });

    it('changes no frame from the display menu while the menu has no dataset', () => {
        const { result } = renderHook(() => useDatasetViewerFrames('Neuroglancer'));
        const omeZarrFrame = {
            path: 'https://ng/old',
            omeZarr: {
                source: 'https://bucket.s3.amazonaws.com/img.zarr/',
                metadata,
                display: { mode: 'single' as const, channelIndex: 0, useRecommendedContrast: false },
            },
            loading: false,
            error: null,
        };
        act(() => result.current.setViewerFrameState('null', omeZarrFrame));
        const framesBefore = result.current.viewerFrames;

        act(() => result.current.handleOmeZarrDisplayChange({ mode: 'composite' }));
        act(() => result.current.handleOmeZarrContrastReset());

        expect(result.current.viewerFrames).toBe(framesBefore);
    });
});
