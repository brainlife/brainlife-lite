import { Table } from '@mui/material';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import EmberTableBody from '../components/EmberTableBody';
import EmberTableHead from '../components/EmberTableHead';
import useEmberTableState from './useEmberTableState';

const state = vi.hoisted(() => ({
    identifier: '000724',
    dataTableFilters: { version: 'draft', pageIndex: 0, pageSize: 20, searchTerm: '', fileType: '' },
    assets: [] as { asset_id: string; path: string }[],
}));
vi.mock('../contexts/EmberNavigationContext', () => ({
    useEmberNavigation: () => ({ ...state, updateDataTableFilter: vi.fn() }),
}));
vi.mock('@tanstack/react-query', () => ({
    useQuery: () => ({ data: { assets: state.assets, count: state.assets.length }, isPlaceholderData: false }),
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
