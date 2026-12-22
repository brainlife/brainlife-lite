import { Table } from '@mui/material';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DANDI_NIFTI_DATATYPES } from '@/domains/dandi/dandiDatatypeMapping';
import EmberTableBody from '../components/EmberTableBody';
import EmberTableHead from '../components/EmberTableHead';
import useEmberTableState from './useEmberTableState';

const state = vi.hoisted(() => ({
    identifier: '000724',
    dataTableFilters: { version: 'draft', pageIndex: 0, pageSize: 20, searchTerm: '', fileType: '' },
    assets: [] as { asset_id: string; path: string }[],
    placeholder: false,
}));
vi.mock('../contexts/EmberNavigationContext', () => ({
    useEmberNavigation: () => ({ ...state, updateDataTableFilter: vi.fn() }),
}));
vi.mock('@tanstack/react-query', () => ({
    useQuery: () => ({
        data: { assets: state.assets, count: state.assets.length },
        isPlaceholderData: state.placeholder,
    }),
}));
vi.mock('@/domains/ember/emberQueries', () => ({ emberQueries: { assets: vi.fn() } }));

describe('EMBER subject/session grouping', () => {
    beforeEach(() => {
        state.assets = [
            { asset_id: 't1', path: 'sub-01/ses-01/sub-01_ses-01_desc-a.json' },
            { asset_id: 't2', path: 'sub-01/ses-01/sub-01_ses-01_desc-b.json' },
            { asset_id: 'other', path: 'sub-02/sub-02_T1w.json' },
        ];
    });

    it('spans one subject/session cell across its assets and places selection second', () => {
        function TableView() {
            const { table } = useEmberTableState({ defaultVersion: 'draft' });
            return (
                <Table>
                    <EmberTableHead table={table} />
                    <EmberTableBody table={table} />
                </Table>
            );
        }
        render(<TableView />);
        expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
            'Subject / Session',
            '',
            'Datatype',
            'Asset',
        ]);
        expect(screen.getByText('01 / 01').closest('td')).toHaveAttribute('rowspan', '2');
        expect(screen.getByText('/sub-01/ses-01')).toBeInTheDocument();
        expect(screen.getByText('02').closest('td')).toHaveAttribute('rowspan', '1');
        expect(screen.getByText('/sub-02')).toBeInTheDocument();
        expect(screen.getAllByText('01 / 01')).toHaveLength(1);
    });
});

const [{ id: rawDatatypeId }, { id: maskDatatypeId }] = DANDI_NIFTI_DATATYPES;
const rawAsset = {
    asset_id: 'raw',
    path: 'derivatives/micr/sub-MR271/sub-MR271_stain-NEFH_seg-GM_desc-raw_SPIM.nii.gz',
};
const gtAsset = {
    asset_id: 'gt',
    path: 'derivatives/micr/sub-NPBB328/sub-NPBB328_stain-NEFL_seg-WM_desc-gt_SPIM.nii.gz',
};
const otherAsset = { asset_id: 'dwi', path: 'sub-I58_dwi.nii.gz' };

describe('EMBER datatype suggestions', () => {
    beforeEach(() => {
        state.identifier = '000724';
        state.dataTableFilters.version = 'draft';
        state.placeholder = false;
        state.assets = [rawAsset, gtAsset, otherAsset];
    });

    it('suggests the reviewed datatypes for the assets on the page', () => {
        const { result } = renderHook(() => useEmberTableState({ defaultVersion: 'draft' }));
        expect(result.current.assetDatatypes).toEqual({ raw: rawDatatypeId, gt: maskDatatypeId });
    });

    it('keeps a selected asset and its suggestion after its page is gone, and drops both on a new version', () => {
        const { result, rerender } = renderHook(() => useEmberTableState({ defaultVersion: 'draft' }));
        act(() => result.current.table.getRow('raw').toggleSelected(true));
        state.assets = [otherAsset];
        rerender();
        expect(result.current.selectedAssetIds).toEqual(['raw']);
        expect(result.current.assetDatatypes).toEqual({ raw: rawDatatypeId });

        state.dataTableFilters.version = '0.260101.0000';
        rerender();
        expect(result.current.selectedAssetIds).toEqual([]);
        expect(result.current.assetDatatypes).toEqual({});
    });
});

describe('EMBER datatype cell', () => {
    const rawSelectLabel = 'Datatype for sub-MR271_stain-NEFH_seg-GM_desc-raw_SPIM.nii.gz';
    let latestDatatypes: Record<string, string> = {};

    function TableView() {
        const { table, assetDatatypes } = useEmberTableState({ defaultVersion: 'draft' });
        latestDatatypes = assetDatatypes;
        return (
            <Table>
                <EmberTableBody table={table} />
            </Table>
        );
    }

    beforeEach(() => {
        state.identifier = '000724';
        state.dataTableFilters.version = 'draft';
        state.placeholder = false;
        state.assets = [rawAsset, gtAsset, otherAsset];
    });

    it('shows the suggestion in an unselected row and lets the user pick another datatype over it', () => {
        render(<TableView />);
        const rawSelect = () => screen.getByRole('combobox', { name: rawSelectLabel });
        expect(rawSelect()).toHaveTextContent(DANDI_NIFTI_DATATYPES[0].name);

        fireEvent.mouseDown(rawSelect());
        fireEvent.click(screen.getByRole('option', { name: DANDI_NIFTI_DATATYPES[1].name }));

        expect(rawSelect()).toHaveTextContent(DANDI_NIFTI_DATATYPES[1].name);
        expect(latestDatatypes.raw).toBe(maskDatatypeId);
    });
});
