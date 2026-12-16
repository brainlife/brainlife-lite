import { dandiQueries } from '@/domains/dandi/dandiQueries';
import { IDandiAsset } from '@/domains/dandi/Dandi.model';
import { useQuery } from '@tanstack/react-query';
import {
    CellContext,
    HeaderContext,
    RowSelectionState,
    Table,
    createColumnHelper,
    getCoreRowModel,
    getExpandedRowModel,
    getGroupedRowModel,
    useReactTable,
} from '@tanstack/react-table';
import { useEffect, useMemo, useState } from 'react';
import DANDIDatatypeCell from '../components/DANDIDatatypeCell';
import DANDITableCell from '../components/DANDITableCell';
import DANDITableHeader from '../components/DANDITableHeader';
import { DANDITableSelectCell } from '../components/DANDITableSelect';
import { useDANDINavigation } from '../contexts/DANDINavigationContext';
import { canRegisterDandiAsset } from '@/domains/dandi/dandiDatatypeMapping';
import {
    SUBJECT_SESSION_COLUMN_ID,
    fileTypeFromPath,
    globFromFilters,
    subjectSessionLabel,
} from '@/domains/dandi/useDANDITableState.helpers';

export type DANDITableRow = IDandiAsset;
export type DANDITableInstance = Table<DANDITableRow>;
export type DANDITableCellContext<TValue = unknown> = CellContext<DANDITableRow, TValue>;
export type DANDITableHeaderContext<TValue = unknown> = HeaderContext<DANDITableRow, TValue>;

const columnHelper = createColumnHelper<DANDITableRow>();
const groupingState = [SUBJECT_SESSION_COLUMN_ID];
const defaultColumn = { enableGrouping: false };

function useDANDITableState({ defaultVersion }: { defaultVersion: string }) {
    const { identifier, dataTableFilters, updateDataTableFilter } = useDANDINavigation();
    const version = dataTableFilters.version || defaultVersion;

    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [cachedAssets, setCachedAssets] = useState<Record<string, IDandiAsset>>({});
    const [cachedCount, setCachedCount] = useState<number | null>(null);
    const [prevVersionKey, setPrevVersionKey] = useState(`${identifier ?? ''}\0${version}`);
    const versionKey = `${identifier ?? ''}\0${version}`;

    if (versionKey !== prevVersionKey) {
        setPrevVersionKey(versionKey);
        setRowSelection({});
        setCachedAssets({});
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
        setCachedAssets((previous) => {
            if (data.assets.every((asset) => previous[asset.asset_id] === asset)) return previous;
            return { ...previous, ...Object.fromEntries(data.assets.map((asset) => [asset.asset_id, asset])) };
        });
    }, [data, isPlaceholderData]);
    const assetCount = (!isPlaceholderData ? data?.count : null) ?? cachedCount ?? 0;
    const pageCount = assetCount === 0 ? 0 : Math.ceil(assetCount / dataTableFilters.pageSize);

    useEffect(() => {
        if (pageCount > 0 && dataTableFilters.pageIndex > pageCount - 1) {
            updateDataTableFilter({ pageIndex: pageCount - 1 }, { replace: true });
        }
    }, [dataTableFilters.pageIndex, pageCount, updateDataTableFilter]);

    const columns = useMemo(
        () => [
            columnHelper.accessor((row) => subjectSessionLabel(row.path), {
                id: SUBJECT_SESSION_COLUMN_ID,
                header: DANDITableHeader,
                cell: DANDITableCell,
                enableGrouping: true,
            }),
            columnHelper.display({
                id: 'select',
                size: 44,
                header: () => null,
                cell: DANDITableSelectCell,
            }),
            columnHelper.accessor((row) => fileTypeFromPath(row.path), {
                id: 'Datatype',
                size: 250,
                header: DANDITableHeader,
                cell: DANDIDatatypeCell,
            }),
            columnHelper.accessor((row) => row.path.split('/').pop() || row.path, {
                id: 'Asset',
                header: DANDITableHeader,
                cell: DANDITableCell,
            }),
        ],
        []
    );

    const table = useReactTable({
        data: assets,
        columns,
        getRowId: (row) => row.asset_id,
        getCoreRowModel: getCoreRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        groupedColumnMode: false,
        enableSorting: false,
        enableRowSelection: (row) =>
            !row.getIsGrouped() && !isPlaceholderData && canRegisterDandiAsset(row.original.path),
        enableMultiRowSelection: true,
        enableSubRowSelection: false,
        manualFiltering: true,
        manualPagination: true,
        autoResetExpanded: false,
        pageCount,
        rowCount: assetCount,
        defaultColumn,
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
            grouping: groupingState,
            expanded: true,
        },
    });

    return {
        table,
        isLoading: isLoading && !isPlaceholderData,
        isFetching,
        isError,
        assetCount,
        selectedAssets: Object.entries(rowSelection)
            .filter(([, selected]) => selected)
            .map(([id]) => cachedAssets[id])
            .filter((asset): asset is IDandiAsset => !!asset),
    };
}

export default useDANDITableState;
