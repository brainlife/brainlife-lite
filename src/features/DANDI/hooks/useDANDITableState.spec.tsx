import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import useDANDITableState from './useDANDITableState';

const state = vi.hoisted(() => ({
    identifier: '000724',
    filters: { version: 'draft', pageIndex: 0, pageSize: 20, searchTerm: '', fileType: '' },
    assets: [] as { asset_id: string; path: string }[],
    placeholder: false,
}));
vi.mock('../contexts/DANDINavigationContext', () => ({
    useDANDINavigation: () => ({ ...state, updateFilter: vi.fn() }),
}));
vi.mock('@tanstack/react-query', () => ({
    useQuery: () => ({ data: { assets: state.assets, count: 40 }, isPlaceholderData: state.placeholder }),
}));
vi.mock('@/hooks/dandiQueries', () => ({ dandiQueries: { assets: vi.fn() } }));

describe('DANDI selection and mapping state', () => {
    beforeEach(() => {
        state.identifier = '000724';
        state.filters.version = 'draft';
        state.placeholder = false;
        state.assets = [
            {
                asset_id: 'raw',
                path: 'derivatives/micr/sub-MR271/sub-MR271_stain-NEFH_seg-GM_desc-raw_SPIM.nii.gz',
            },
        ];
    });

    it('keeps selected mappings across pages and clears them when the version changes', async () => {
        const { result, rerender } = renderHook(() => useDANDITableState({ defaultVersion: 'draft' }));
        await waitFor(() => expect(result.current.table.getRow('raw').getCanSelect()).toBe(true));
        act(() => result.current.table.getRow('raw').toggleSelected(true));
        state.assets = [
            { asset_id: 'gt', path: 'derivatives/micr/sub-NPBB328/sub-NPBB328_stain-NEFL_seg-WM_desc-gt_SPIM.nii.gz' },
        ];
        rerender();
        await waitFor(() => expect(result.current.table.getRow('gt').getCanSelect()).toBe(true));
        act(() => result.current.table.getRow('gt').toggleSelected(true));
        expect(result.current.selectedAssetIds).toEqual(['raw', 'gt']);
        expect(result.current.selectedAssets.map((asset) => asset.asset_id)).toEqual(['raw', 'gt']);
        state.filters.version = '0.260101.0000';
        state.placeholder = true;
        rerender();
        expect(result.current.selectedAssetIds).toEqual([]);
        expect(result.current.selectedAssets).toEqual([]);
        expect(result.current.table.getRow('gt').getCanSelect()).toBe(false);
    });

    it('allows NIfTI selection before mapping and blocks unsupported files', () => {
        state.assets = [
            { asset_id: 'dwi', path: 'sub-I58_dwi.nii.gz' },
            { asset_id: 'json', path: 'dataset_description.json' },
            { asset_id: 'nwb', path: 'recording.nwb' },
        ];
        const { result } = renderHook(() => useDANDITableState({ defaultVersion: 'draft' }));
        expect(result.current.table.getRow('dwi').getCanSelect()).toBe(true);
        expect(result.current.table.getRow('json').getCanSelect()).toBe(false);
        expect(result.current.table.getRow('nwb').getCanSelect()).toBe(true);
    });
});
