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

export type DANDITableRow = IDandiAsset;
export type DANDITableInstance = Table<DANDITableRow>;
export type DANDITableCellContext<TValue = unknown> = CellContext<DANDITableRow, TValue>;
export type DANDITableHeaderContext<TValue = unknown> = HeaderContext<DANDITableRow, TValue>;

const columnHelper = createColumnHelper<DANDITableRow>();

function fileTypeFromPath(path: string): string {
    const filename = path.split('/').pop() || '';
    if (filename.endsWith('.nii.gz')) return 'nii.gz';
    if (filename.endsWith('.nii')) return 'nii';
    if (filename.endsWith('.zarr')) return 'zarr';
    if (filename.endsWith('.nwb')) return 'nwb';
    const lastDot = filename.lastIndexOf('.');
    return lastDot > 0 ? filename.substring(lastDot + 1) : 'unknown';
}

function bidsIdentity(path: string) {
    const subject = path.match(/(?:^|\/)sub-([^/_]+)/)?.[1];
    const fullSession = path.match(/(?:^|[_/])ses-([^_/]+)/)?.[1];
    const session =
        subject && fullSession?.startsWith(`${subject}-`) ? fullSession.slice(subject.length + 1) : fullSession;
    return { subject, session };
}

function globFromFilters(searchTerm: string, fileType: string): string | undefined {
    const search = searchTerm.trim().replace(/[*?[\]\\]/g, '');
    const suffix = fileType ? `.${fileType}` : '';
    if (search && suffix) return `*${search}*${suffix}`;
    if (search) return `*${search}*`;
    if (suffix) return `*${suffix}`;
    return undefined;
}

function useDANDITableState({ defaultVersion }: { defaultVersion: string }) {
    const { identifier, filters, updateFilter } = useDANDINavigation();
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
        dandiQueries.assets(identifier || '', version, {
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

export default useDANDITableState;
