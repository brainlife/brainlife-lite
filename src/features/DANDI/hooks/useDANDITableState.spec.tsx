import { Table } from '@mui/material';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { flexRender } from '@tanstack/react-table';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DANDITableBody from '../components/DANDITableBody';
import DANDITableHead from '../components/DANDITableHead';
import useDANDITableState from './useDANDITableState';

const state = vi.hoisted(() => ({
    identifier: '000724',
    dataTableFilters: { version: 'draft', pageIndex: 0, pageSize: 20, searchTerm: '', fileType: '' },
    assets: [] as { asset_id: string; path: string }[],
    placeholder: false,
    count: 40,
}));
vi.mock('../contexts/DANDINavigationContext', () => ({
    useDANDINavigation: () => ({ ...state, updateDataTableFilter: vi.fn() }),
}));
vi.mock('@tanstack/react-query', () => ({
    useQuery: () => ({ data: { assets: state.assets, count: state.count }, isPlaceholderData: state.placeholder }),
}));
vi.mock('@/domains/dandi/dandiQueries', () => ({ dandiQueries: { assets: vi.fn() } }));

describe('DANDI selection and mapping state', () => {
    beforeEach(() => {
        state.identifier = '000724';
        state.dataTableFilters.version = 'draft';
        state.placeholder = false;
        state.count = 40;
        state.assets = [
            {
                asset_id: 'raw',
                path: 'derivatives/micr/sub-MR271/sub-MR271_stain-NEFH_seg-GM_desc-raw_SPIM.nii.gz',
            },
        ];
    });

    it('keeps selected assets across pages and clears them when the version changes', async () => {
        const { result, rerender } = renderHook(() => useDANDITableState({ defaultVersion: 'draft' }));
        await waitFor(() => expect(result.current.table.getRow('raw').getCanSelect()).toBe(true));
        act(() => result.current.table.getRow('raw').toggleSelected(true));
        state.assets = [
            { asset_id: 'gt', path: 'derivatives/micr/sub-NPBB328/sub-NPBB328_stain-NEFL_seg-WM_desc-gt_SPIM.nii.gz' },
        ];
        rerender();
        await waitFor(() => expect(result.current.table.getRow('gt').getCanSelect()).toBe(true));
        act(() => result.current.table.getRow('gt').toggleSelected(true));
        expect(result.current.selectedAssets.map((asset) => asset.asset_id)).toEqual(['raw', 'gt']);
        state.dataTableFilters.version = '0.260101.0000';
        state.placeholder = true;
        rerender();
        expect(result.current.selectedAssets).toEqual([]);
        expect(result.current.table.getRow('gt').getCanSelect()).toBe(false);
    });

    it('spans one subject/session cell across its assets and places selection second', () => {
        state.assets = [
            { asset_id: 't1', path: 'sub-01/ses-01/sub-01_ses-01_desc-a.json' },
            { asset_id: 't2', path: 'sub-01/ses-01/sub-01_ses-01_desc-b.json' },
            { asset_id: 'other', path: 'sub-02/sub-02_T1w.json' },
        ];
        function TableView() {
            const { table } = useDANDITableState({ defaultVersion: 'draft' });
            return (
                <Table>
                    <DANDITableHead table={table} />
                    <DANDITableBody table={table} />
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
        expect(screen.getByText('02').closest('td')).toHaveAttribute('rowspan', '1');
        expect(screen.getAllByText('01 / 01')).toHaveLength(1);
    });

    it('selects one asset from the second column without selecting the rest of its group', () => {
        vi.stubGlobal(
            'ResizeObserver',
            class {
                observe() {}
                unobserve() {}
                disconnect() {}
            }
        );
        state.assets = [
            { asset_id: 'a', path: 'sub-01/ses-01/sub-01_ses-01_a.nwb' },
            { asset_id: 'b', path: 'sub-01/ses-01/sub-01_ses-01_b.nwb' },
        ];
        let latest!: ReturnType<typeof useDANDITableState>;
        function TableView() {
            latest = useDANDITableState({ defaultVersion: 'draft' });
            return (
                <Table>
                    <DANDITableHead table={latest.table} />
                    <DANDITableBody table={latest.table} />
                </Table>
            );
        }
        render(<TableView />);
        expect(screen.getAllByRole('columnheader')[1].querySelector('input[type="checkbox"]')).toBeNull();
        fireEvent.click(screen.getByRole('checkbox', { name: 'Select sub-01_ses-01_a.nwb' }));
        expect(latest.selectedAssets.map((asset) => asset.asset_id)).toEqual(['a']);
    });

    it('shows unknown for unsupported datatypes', () => {
        state.assets = [{ asset_id: 'json', path: 'dataset_description.json' }];
        function DatatypeCell() {
            const latest = useDANDITableState({ defaultVersion: 'draft' });
            const cell = latest.table
                .getRow('json')
                .getAllCells()
                .find((item) => item.column.id === 'Datatype')!;
            return <>{flexRender(cell.column.columnDef.cell, cell.getContext())}</>;
        }
        render(<DatatypeCell />);
        expect(screen.getByText('unknown')).toBeInTheDocument();
    });

    it('shows the recognized datatype for a mapped NIfTI asset', () => {
        state.assets = [
            {
                asset_id: 'raw',
                path: 'derivatives/micr/sub-MR271/sub-MR271_stain-NEFH_seg-GM_desc-raw_SPIM.nii.gz',
            },
        ];
        function DatatypeCell() {
            const latest = useDANDITableState({ defaultVersion: 'draft' });
            const cell = latest.table
                .getRow('raw')
                .getAllCells()
                .find((item) => item.column.id === 'Datatype')!;
            return <>{flexRender(cell.column.columnDef.cell, cell.getContext())}</>;
        }
        render(<DatatypeCell />);
        expect(screen.getByText('microscopy/nifti')).toBeInTheDocument();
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

    it('counts the assets on screen while the next page loads, and the new count once it arrives', () => {
        state.count = 40;
        state.placeholder = true;
        const { result, rerender } = renderHook(() => useDANDITableState({ defaultVersion: 'draft' }));
        expect(result.current.assetCount).toBe(40);
        state.count = 3;
        state.placeholder = false;
        rerender();
        expect(result.current.assetCount).toBe(3);
        expect(result.current.table.getPageCount()).toBe(1);
    });
});
