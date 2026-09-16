import { emberQueries } from '@/hooks/emberQueries';
import { IDandiAsset } from '@/models/Dandi.model';
import { useQuery } from '@tanstack/react-query';
import {
    CellContext,
    HeaderContext,
    RowSelectionState,
    Table,
    createColumnHelper,
    getCoreRowModel,
    useReactTable,
} from '@tanstack/react-table';
import { useEffect, useMemo, useState } from 'react';
import { Box, MenuItem, Select, Typography } from '@mui/material';
import { canRegisterDandiAsset, DANDI_NIFTI_DATATYPES, suggestedDandiDatatype } from '@/features/DANDI/dandiDatatypeMapping';
import EmberTableCell from '../components/EmberTableCell';
import EmberTableHeader from '../components/EmberTableHeader';
import { EmberTableSelectCell, EmberTableSelectHeader } from '../components/EmberTableSelect';
import { useEmberNavigation } from '../contexts/EmberNavigationContext';
import { bidsIdentity, fileTypeFromPath, globFromFilters } from './useEmberTableState.helpers';

export type EmberTableRow = IDandiAsset;
export type EmberTableInstance = Table<EmberTableRow>;
export type EmberTableCellContext<TValue = unknown> = CellContext<EmberTableRow, TValue>;
export type EmberTableHeaderContext<TValue = unknown> = HeaderContext<EmberTableRow, TValue>;

const columnHelper = createColumnHelper<EmberTableRow>();

function useEmberTableState({ defaultVersion }: { defaultVersion: string }) {
    const { identifier, filters, updateFilter } = useEmberNavigation();
    const version = filters.version || defaultVersion;

    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [assetDatatypes, setAssetDatatypes] = useState<Record<string, string>>({});
    const [cachedCount, setCachedCount] = useState<number | null>(null);
    const [prevVersionKey, setPrevVersionKey] = useState(`${identifier ?? ''}\0${version}`);
    const versionKey = `${identifier ?? ''}\0${version}`;

    if (versionKey !== prevVersionKey) {
        setPrevVersionKey(versionKey);
        setRowSelection({});
        setAssetDatatypes({});
    }

    useEffect(() => {
        if (!filters.version && defaultVersion) {
            updateFilter({ version: defaultVersion, pageIndex: filters.pageIndex }, { replace: true });
        }
    }, [defaultVersion, filters.pageIndex, filters.version, updateFilter]);

    const glob = globFromFilters(filters.searchTerm, filters.fileType);
    const { data, isLoading, isFetching, isError, isPlaceholderData } = useQuery(
        emberQueries.assets(identifier || '', version, {
            page: filters.pageIndex + 1,
            pageSize: filters.pageSize,
            glob,
        })
    );

    useEffect(() => {
        if (!isPlaceholderData && data?.count != null) {
            setCachedCount(data.count);
        }
    }, [isPlaceholderData, data?.count]);

    const assets = data?.assets ?? [];
    useEffect(() => {
        if (isPlaceholderData || !data) return;
        setAssetDatatypes((previous) => {
            const next = { ...previous };
            for (const asset of data.assets) {
                const suggested = suggestedDandiDatatype(identifier || '', asset.path);
                if (suggested && !(asset.asset_id in next)) next[asset.asset_id] = suggested;
            }
            return Object.keys(next).length === Object.keys(previous).length ? previous : next;
        });
    }, [data, identifier, isPlaceholderData]);
    const assetCount = (!isPlaceholderData ? data?.count : null) ?? cachedCount ?? 0;
    const pageCount = assetCount === 0 ? 0 : Math.ceil(assetCount / filters.pageSize);

    useEffect(() => {
        if (pageCount > 0 && filters.pageIndex > pageCount - 1) {
            updateFilter({ pageIndex: pageCount - 1 }, { replace: true });
        }
    }, [filters.pageIndex, pageCount, updateFilter]);

    const columns = useMemo(
        () => [
            columnHelper.display({
                id: 'select',
                size: 44,
                header: EmberTableSelectHeader,
                cell: EmberTableSelectCell,
            }),
            columnHelper.accessor(
                (row) => {
                    const { subject, session } = bidsIdentity(row.path);
                    const sessionString = session ? ` / ${session}` : '';
                    return `${subject || ''}${sessionString}`;
                },
                {
                    id: 'Subject / Session',
                    header: EmberTableHeader,
                    cell: EmberTableCell,
                }
            ),
            columnHelper.accessor((row) => fileTypeFromPath(row.path), {
                id: 'Datatype',
                size: 250,
                header: EmberTableHeader,
                cell: (context) => {
                    const asset = context.row.original;
                    if (!asset.path.toLowerCase().endsWith('.nii.gz')) return <EmberTableCell {...context} />;
                    return (
                        <Box onClick={(event) => event.stopPropagation()}>
                            <Typography variant="caption" color="text.secondary">
                                nii.gz
                            </Typography>
                            <Select
                                size="small"
                                fullWidth
                                displayEmpty
                                value={assetDatatypes[asset.asset_id] || ''}
                                inputProps={{ 'aria-label': `Datatype for ${asset.path.split('/').pop()}` }}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    setAssetDatatypes((previous) => ({ ...previous, [asset.asset_id]: value }));
                                    if (!value)
                                        setRowSelection((previous) => ({ ...previous, [asset.asset_id]: false }));
                                }}
                            >
                                <MenuItem value="">Choose datatype</MenuItem>
                                {DANDI_NIFTI_DATATYPES.map((datatype) => (
                                    <MenuItem key={datatype.id} value={datatype.id}>
                                        {datatype.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </Box>
                    );
                },
            }),
            columnHelper.accessor((row) => row.path.split('/').pop() || row.path, {
                id: 'Asset',
                header: EmberTableHeader,
                cell: EmberTableCell,
            }),
            columnHelper.accessor('size', {
                id: 'Size',
                size: 120,
                header: EmberTableHeader,
                cell: EmberTableCell,
            }),
        ],
        [assetDatatypes]
    );

    const table = useReactTable({
        data: assets,
        columns,
        getRowId: (row) => row.asset_id,
        getCoreRowModel: getCoreRowModel(),
        enableSorting: false,
        enableRowSelection: (row) =>
            !isPlaceholderData && canRegisterDandiAsset(row.original.path, assetDatatypes[row.original.asset_id]),
        enableMultiRowSelection: true,
        manualFiltering: true,
        manualPagination: true,
        pageCount,
        rowCount: assetCount,
        onPaginationChange: (updater) => {
            const current = { pageIndex: filters.pageIndex, pageSize: filters.pageSize };
            const next = typeof updater === 'function' ? updater(current) : updater;
            updateFilter(
                next.pageSize !== current.pageSize
                    ? { pageSize: next.pageSize, pageIndex: 0 }
                    : { pageIndex: next.pageIndex },
                { replace: true }
            );
        },
        onRowSelectionChange: setRowSelection,
        state: {
            pagination: { pageIndex: filters.pageIndex, pageSize: filters.pageSize },
            rowSelection,
        },
    });

    return {
        table,
        isLoading: isLoading && !isPlaceholderData,
        isFetching,
        isError,
        assetCount,
        assetDatatypes,
        selectedAssetIds: Object.entries(rowSelection)
            .filter(([, selected]) => selected)
            .map(([id]) => id),
    };
}

export default useEmberTableState;
