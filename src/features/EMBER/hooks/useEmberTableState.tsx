import { emberQueries } from '@/domains/ember/emberQueries';
import { IDandiAsset } from '@/domains/dandi/Dandi.model';
import { useQuery } from '@tanstack/react-query';
import {
    CellContext,
    HeaderContext,
    OnChangeFn,
    RowSelectionState,
    Table,
    createColumnHelper,
    getCoreRowModel,
    getExpandedRowModel,
    getGroupedRowModel,
    useReactTable,
} from '@tanstack/react-table';
import { useEffect, useMemo, useState } from 'react';
import { canRegisterDandiAsset, suggestedDandiDatatype } from '@/domains/dandi/dandiDatatypeMapping';
import EmberTableCell from '../components/EmberTableCell';
import { createEmberDatatypeCell } from '../components/EmberDatatypeCell';
import EmberTableHeader from '../components/EmberTableHeader';
import { EmberTableSelectCell } from '../components/EmberTableSelect';
import { useEmberNavigation } from '../contexts/EmberNavigationContext';
import {
    SUBJECT_SESSION_COLUMN_ID,
    fileTypeFromPath,
    globFromFilters,
    subjectSessionLabel,
} from './useEmberTableState.helpers';

export type EmberTableRow = IDandiAsset;
export type EmberTableInstance = Table<EmberTableRow>;
export type EmberTableCellContext<TValue = unknown> = CellContext<EmberTableRow, TValue>;
export type EmberTableHeaderContext<TValue = unknown> = HeaderContext<EmberTableRow, TValue>;

const columnHelper = createColumnHelper<EmberTableRow>();

function suggestDatatypes(identifier: string, assets: IDandiAsset[]): Record<string, string> {
    return Object.fromEntries(
        assets.flatMap((asset) => {
            const suggested = suggestedDandiDatatype(identifier, asset.path);
            return suggested ? [[asset.asset_id, suggested]] : [];
        })
    );
}

const groupingState = [SUBJECT_SESSION_COLUMN_ID];
const defaultColumn = { enableGrouping: false };

function useEmberTableState({ defaultVersion }: { defaultVersion: string }) {
    const { identifier, dataTableFilters, updateDataTableFilter } = useEmberNavigation();
    const version = dataTableFilters.version || defaultVersion;

    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [assetDatatypes, setAssetDatatypes] = useState<Record<string, string>>({});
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
        emberQueries.assets(identifier || '', version, {
            page: dataTableFilters.pageIndex + 1,
            pageSize: dataTableFilters.pageSize,
            glob,
        })
    );

    const assets = useMemo(() => data?.assets ?? [], [data]);
    const assetCount = data?.count ?? 0;
    const suggestedDatatypes = useMemo(() => suggestDatatypes(identifier || '', assets), [identifier, assets]);
    const assetDatatypesWithSuggestions = useMemo(
        () => ({ ...suggestedDatatypes, ...assetDatatypes }),
        [suggestedDatatypes, assetDatatypes]
    );

    const handleRowSelectionChange: OnChangeFn<RowSelectionState> = (updater) => {
        const nextSelection = typeof updater === 'function' ? updater(rowSelection) : updater;
        setRowSelection(nextSelection);
        const newSuggestions = Object.entries(suggestedDatatypes).filter(
            ([assetId]) => nextSelection[assetId] && !(assetId in assetDatatypes)
        );
        if (newSuggestions.length === 0) return;
        setAssetDatatypes((previous) => ({ ...Object.fromEntries(newSuggestions), ...previous }));
    };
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
                header: EmberTableHeader,
                cell: EmberTableCell,
                enableGrouping: true,
            }),
            columnHelper.display({
                id: 'select',
                size: 44,
                header: () => null,
                cell: EmberTableSelectCell,
            }),
            columnHelper.accessor((row) => fileTypeFromPath(row.path), {
                id: 'Datatype',
                size: 250,
                header: EmberTableHeader,
                cell: createEmberDatatypeCell(assetDatatypesWithSuggestions, setAssetDatatypes),
            }),
            columnHelper.accessor((row) => row.path.split('/').pop() || row.path, {
                id: 'Asset',
                header: EmberTableHeader,
                cell: EmberTableCell,
            }),
        ],
        [assetDatatypesWithSuggestions]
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
        onRowSelectionChange: handleRowSelectionChange,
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
        assetDatatypes: assetDatatypesWithSuggestions,
        selectedAssetIds: Object.entries(rowSelection)
            .filter(([, selected]) => selected)
            .map(([id]) => id),
    };
}

export default useEmberTableState;
