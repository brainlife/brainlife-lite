import { dandiQueries } from '@/hooks/dandiQueries';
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
import { canRegisterDandiAsset, DANDI_NIFTI_DATATYPES, suggestedDandiDatatype } from '../dandiDatatypeMapping';
import DANDITableCell from '../components/DANDITableCell';
import DANDITableHeader from '../components/DANDITableHeader';
import { DANDITableSelectCell, DANDITableSelectHeader } from '../components/DANDITableSelect';
import { useDANDINavigation } from '../contexts/DANDINavigationContext';
import { bidsIdentity, fileTypeFromPath, globFromFilters } from './useDANDITableState.helpers';

export type DANDITableRow = IDandiAsset;
export type DANDITableInstance = Table<DANDITableRow>;
export type DANDITableCellContext<TValue = unknown> = CellContext<DANDITableRow, TValue>;
export type DANDITableHeaderContext<TValue = unknown> = HeaderContext<DANDITableRow, TValue>;

const columnHelper = createColumnHelper<DANDITableRow>();

function useDANDITableState({ defaultVersion }: { defaultVersion: string }) {
    const { identifier, dataTableFilters, updateDataTableFilter } = useDANDINavigation();
    const version = dataTableFilters.version || defaultVersion;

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
        if (!dataTableFilters.version && defaultVersion) {
            updateDataTableFilter(
                { version: defaultVersion, pageIndex: dataTableFilters.pageIndex },
                { replace: true }
            );
        }
    }, [defaultVersion, dataTableFilters.pageIndex, dataTableFilters.version, updateDataTableFilter]);

    const glob = globFromFilters(dataTableFilters.searchTerm, dataTableFilters.fileType);
    const { data, isLoading, isFetching, isError, isPlaceholderData } = useQuery(
        dandiQueries.assets(identifier || '', version, {
            page: dataTableFilters.pageIndex + 1,
            pageSize: dataTableFilters.pageSize,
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
    const pageCount = assetCount === 0 ? 0 : Math.ceil(assetCount / dataTableFilters.pageSize);

    useEffect(() => {
        if (pageCount > 0 && dataTableFilters.pageIndex > pageCount - 1) {
            updateDataTableFilter({ pageIndex: pageCount - 1 }, { replace: true });
        }
    }, [dataTableFilters.pageIndex, pageCount, updateDataTableFilter]);

    const columns = useMemo(
        () => [
            columnHelper.display({
                id: 'select',
                size: 44,
                header: DANDITableSelectHeader,
                cell: DANDITableSelectCell,
            }),
            columnHelper.accessor(
                (row) => {
                    const { subject, session } = bidsIdentity(row.path);
                    const sessionString = session ? ` / ${session}` : '';
                    return `${subject || ''}${sessionString}`;
                },
                {
                    id: 'Subject / Session',
                    header: DANDITableHeader,
                    cell: DANDITableCell,
                }
            ),
            columnHelper.accessor((row) => fileTypeFromPath(row.path), {
                id: 'Datatype',
                size: 250,
                header: DANDITableHeader,
                cell: (context) => {
                    const asset = context.row.original;
                    if (!asset.path.toLowerCase().endsWith('.nii.gz')) return <DANDITableCell {...context} />;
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
                header: DANDITableHeader,
                cell: DANDITableCell,
            }),
            columnHelper.accessor('size', {
                id: 'Size',
                size: 120,
                header: DANDITableHeader,
                cell: DANDITableCell,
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
            const current = { pageIndex: dataTableFilters.pageIndex, pageSize: dataTableFilters.pageSize };
            const next = typeof updater === 'function' ? updater(current) : updater;
            updateDataTableFilter(
                next.pageSize !== current.pageSize
                    ? { pageSize: next.pageSize, pageIndex: 0 }
                    : { pageIndex: next.pageIndex },
                { replace: true }
            );
        },
        onRowSelectionChange: setRowSelection,
        state: {
            pagination: { pageIndex: dataTableFilters.pageIndex, pageSize: dataTableFilters.pageSize },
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

export default useDANDITableState;
