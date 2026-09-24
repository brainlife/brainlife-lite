import { bossDBQueries } from '@/hooks/bossDBQueries';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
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
import {
    BossDBTableRow,
    bossDBDatatypeTag,
    bossDBRowId,
    paginateItems,
    ROW_ID_SEPARATOR,
    SUBJECT_SESSION_COLUMN_ID,
} from '../BossDB.helpers';
import { useBossDBNavigation } from '../contexts/BossDBNavigationContext';
import { BossDBTableSelectCell } from '../components/BossDBTableSelect';
import { BossDBTableHeader } from '../components/BossDBTableHead';
import BossDBTableCell from '../components/BossDBTableCell';

export type BossDBTableInstance = Table<BossDBTableRow>;
export type BossDBTableCellContext<TValue = unknown> = CellContext<BossDBTableRow, TValue>;
export type BossDBTableHeaderContext<TValue = unknown> = HeaderContext<BossDBTableRow, TValue>;
export type BossDBSelectedChannel = { experiment: string; channel: string };

const CHANNEL_FETCH_CONCURRENCY = 8;
const groupingState = [SUBJECT_SESSION_COLUMN_ID];
const emptyRows: BossDBTableRow[] = [];
const defaultColumn = { enableGrouping: false };
const columnHelper = createColumnHelper<BossDBTableRow>();

const columns = [
    columnHelper.accessor((row) => row.experiment, {
        id: SUBJECT_SESSION_COLUMN_ID,
        header: BossDBTableHeader,
        cell: BossDBTableCell,
        enableGrouping: true,
    }),
    columnHelper.display({
        id: 'select',
        size: 44,
        cell: BossDBTableSelectCell,
    }),
    columnHelper.accessor((row) => (row.channel ? bossDBDatatypeTag(row.channel.type) : ''), {
        id: 'Datatype',
        size: 220,
        header: BossDBTableHeader,
        cell: BossDBTableCell,
    }),
    columnHelper.accessor((row) => row.channel?.name ?? '', {
        id: 'Asset',
        size: 220,
        header: BossDBTableHeader,
        cell: BossDBTableCell,
    }),
    columnHelper.accessor((row) => row.channel?.datatype ?? '', {
        id: 'Type',
        header: BossDBTableHeader,
        cell: BossDBTableCell,
    }),
];

async function mapWithConcurrency<T, R>(
    items: T[],
    concurrency: number,
    mapper: (item: T) => Promise<R>
): Promise<R[]> {
    const results = new Array<R>(items.length);
    let nextIndex = 0;

    async function worker() {
        while (nextIndex < items.length) {
            const index = nextIndex;
            nextIndex += 1;
            results[index] = await mapper(items[index]);
        }
    }

    await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));
    return results;
}

function useBossDBTableState() {
    const queryClient = useQueryClient();
    const { identifier, dataTableFilters, updateDataTableFilter } = useBossDBNavigation();
    const {
        data: collection,
        isLoading: loadingCollection,
        isError: isCollectionError,
    } = useQuery(bossDBQueries.detail(identifier));
    const collectionName = useMemo(() => {
        if (!collection) return '';
        const locationRoot = (collection.locations ?? [])
            .map((location) => location.uri?.replace(/^\/+/, '').split('/').filter(Boolean)[0])
            .find(Boolean);
        const collectionRoot = (collection.collections ?? [])
            .map((value) => value.match(/^bossdb:\/\/([^/]+)/i)?.[1])
            .find(Boolean);
        return locationRoot || collectionRoot || String(collection.id);
    }, [collection]);

    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [selectionCollection, setSelectionCollection] = useState(collectionName);
    if (collectionName !== selectionCollection) {
        setSelectionCollection(collectionName);
        setRowSelection({});
    }

    const {
        data: experiments = [],
        isLoading: loadingExperiments,
        isFetching: fetchingExperiments,
        isError: isExperimentsError,
    } = useQuery(bossDBQueries.experiments(collectionName));

    const filteredExperiments = useMemo(() => {
        const term = dataTableFilters.searchTerm.trim().toLowerCase();
        if (!term) return experiments;
        return experiments.filter((name) => name.toLowerCase().includes(term));
    }, [experiments, dataTableFilters.searchTerm]);
    const experimentCount = filteredExperiments.length;
    const pageCount = experimentCount === 0 ? 0 : Math.ceil(experimentCount / dataTableFilters.pageSize);
    const safePageIndex = pageCount === 0 ? 0 : Math.min(dataTableFilters.pageIndex, pageCount - 1);
    const pageExperiments = useMemo(
        () => paginateItems(filteredExperiments, safePageIndex, dataTableFilters.pageSize),
        [filteredExperiments, safePageIndex, dataTableFilters.pageSize]
    );

    useEffect(() => {
        if (pageCount > 0 && dataTableFilters.pageIndex > pageCount - 1) {
            updateDataTableFilter({ pageIndex: pageCount - 1 }, { replace: true });
        }
    }, [dataTableFilters.pageIndex, pageCount, updateDataTableFilter]);

    const {
        data: channelRows,
        isLoading: loadingChannels,
        isFetching: fetchingChannels,
        isError: isChannelsError,
    } = useQuery({
        queryKey: [...bossDBQueries.collections(), 'page-channels', collectionName, pageExperiments],
        enabled: Boolean(collectionName) && pageExperiments.length > 0,
        placeholderData: keepPreviousData,
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        queryFn: async () => {
            const channelsByExperiment = await mapWithConcurrency(
                pageExperiments,
                CHANNEL_FETCH_CONCURRENCY,
                (experiment) => queryClient.fetchQuery(bossDBQueries.channels(collectionName, experiment))
            );
            const nextRows: BossDBTableRow[] = [];
            pageExperiments.forEach((experiment, index) => {
                const channels = channelsByExperiment[index] ?? [];
                if (channels.length === 0) {
                    nextRows.push({ experiment, channel: null });
                    return;
                }
                channels.forEach((channel) => nextRows.push({ experiment, channel }));
            });
            return nextRows;
        },
    });
    const rows = pageExperiments.length > 0 ? channelRows ?? emptyRows : emptyRows;

    const selectedChannels = useMemo(
        () =>
            Object.entries(rowSelection).flatMap(([id, selected]) => {
                if (!selected) return [];
                const separator = id.indexOf(ROW_ID_SEPARATOR);
                if (separator <= 0 || separator === id.length - 1) return [];
                return [{ experiment: id.slice(0, separator), channel: id.slice(separator + 1) }];
            }),
        [rowSelection]
    );

    const table = useReactTable({
        data: rows,
        columns,
        getRowId: (row) => (row.channel ? bossDBRowId(row.experiment, row.channel.name) : row.experiment),
        getCoreRowModel: getCoreRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        groupedColumnMode: false,
        enableSorting: false,
        enableMultiRowSelection: true,
        enableSubRowSelection: false,
        enableRowSelection: (row) => !row.getIsGrouped() && row.original.channel != null,
        manualFiltering: true,
        manualPagination: true,
        autoResetExpanded: false,
        pageCount,
        rowCount: experimentCount,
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
            pagination: { pageIndex: safePageIndex, pageSize: dataTableFilters.pageSize },
            rowSelection,
            grouping: groupingState,
            expanded: true,
        },
    });

    const waitingForChannels = pageExperiments.length > 0 && loadingChannels;
    return {
        table,
        collectionName,
        experimentCount,
        hasFilters: Boolean(dataTableFilters.searchTerm),
        selectedChannels,
        isLoading: loadingCollection || loadingExperiments || waitingForChannels,
        isFetching: fetchingExperiments || fetchingChannels,
        isError: isCollectionError || isExperimentsError || isChannelsError,
    };
}

export default useBossDBTableState;
