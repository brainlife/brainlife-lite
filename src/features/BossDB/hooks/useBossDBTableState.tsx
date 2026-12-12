import { bossDBQueries } from '@/domains/bossDB/bossDBQueries';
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
import {
    BossDBTableRow,
    bossDBDatatypeTag,
    bossDBRowId,
    paginateItems,
    parseBossDBRowId,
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
export type BossDBSelectedChannel = { collection: string; experiment: string; channel: string };

const groupingState = [SUBJECT_SESSION_COLUMN_ID];
const emptyRows: BossDBTableRow[] = [];
const defaultColumn = { enableGrouping: false };
const columnHelper = createColumnHelper<BossDBTableRow>();

const columns = [
    columnHelper.accessor((row) => `${row.collection}${ROW_ID_SEPARATOR}${row.experiment}`, {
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
];

function useBossDBTableState() {
    const { identifier, dataTableFilters, updateDataTableFilter } = useBossDBNavigation();
    const {
        data: project,
        isLoading: loadingProject,
        isError: isProjectError,
    } = useQuery(bossDBQueries.detail(identifier));
    const collections = project?.collections ?? [];
    /**
     * Note that identifier is not a collection ID, it's a project ID.
     * The Identifier can be the same as collection id (xu2024 for example, boss://xu2024) however that is not always the case.
     * For example, with flywire, the Identifier is flywire2020, but the collection is boss://flywire.
     *
     * Also, some projects may have multiple collections, though confusingly a single bossDBURI.
     * 1. We get the project from the identifier
     * 2. We get the collections from the project based on their collection URIs
     * 3. We get the experiments from the collections
     * 4. We get the channels from the experiments
     */
    const selectedCollection = collections.includes(dataTableFilters.collection)
        ? dataTableFilters.collection
        : collections[0] ?? '';
    const rawCollectionName = selectedCollection.replace(/^bossdb:\/\//i, '');

    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

    useEffect(() => {
        setRowSelection({});
    }, [dataTableFilters.collection]);

    useEffect(() => {
        if (collections.length < 2 || !selectedCollection || dataTableFilters.collection === selectedCollection) return;
        updateDataTableFilter(
            { collection: selectedCollection, pageIndex: dataTableFilters.pageIndex },
            { replace: true }
        );
    }, [
        collections.length,
        dataTableFilters.collection,
        dataTableFilters.pageIndex,
        selectedCollection,
        updateDataTableFilter,
    ]);

    const {
        data: experiments = [],
        isLoading: loadingExperiments,
        isFetching: fetchingExperiments,
        isError: isExperimentsError,
    } = useQuery(bossDBQueries.experiments(selectedCollection));

    const filteredExperiments = useMemo(() => {
        const term = dataTableFilters.searchTerm.trim().toLowerCase();
        if (!term) return experiments;
        return experiments.filter((experiment) => (experiment.attributes.Name ?? '').toLowerCase().includes(term));
    }, [experiments, dataTableFilters.searchTerm]);
    const experimentCount = filteredExperiments.length;
    const pageCount = experimentCount === 0 ? 0 : Math.ceil(experimentCount / dataTableFilters.pageSize);
    const pageIndex = pageCount === 0 ? 0 : Math.min(dataTableFilters.pageIndex, pageCount - 1);
    const pageExperiments = useMemo(
        () => paginateItems(filteredExperiments, pageIndex, dataTableFilters.pageSize),
        [filteredExperiments, pageIndex, dataTableFilters.pageSize]
    );

    useEffect(() => {
        if (pageCount > 0 && dataTableFilters.pageIndex > pageCount - 1) {
            updateDataTableFilter({ pageIndex: pageCount - 1 }, { replace: true });
        }
    }, [dataTableFilters.pageIndex, pageCount, updateDataTableFilter]);

    const {
        data: experimentChannels,
        isLoading: loadingChannels,
        isFetching: fetchingChannels,
        isPlaceholderData,
        isError: isChannelsError,
    } = useQuery(bossDBQueries.experimentChannels(pageExperiments));
    const rows = useMemo(() => {
        if (pageExperiments.length === 0 || !experimentChannels) return emptyRows;
        const nextRows: BossDBTableRow[] = [];
        experimentChannels.forEach(({ experiment, channels }) => {
            const experimentName = experiment.attributes.Name ?? '';
            if (channels.length === 0) {
                nextRows.push({
                    collection: rawCollectionName,
                    experiment: experimentName,
                    channel: null,
                });
                return;
            }
            channels.forEach((channel) =>
                nextRows.push({
                    collection: rawCollectionName,
                    experiment: experimentName,
                    channel: {
                        name: channel.attributes.Name ?? '',
                        type: channel.attributes.ChannelType,
                    },
                })
            );
        });
        return nextRows;
    }, [rawCollectionName, experimentChannels, pageExperiments.length]);

    const selectedChannels = useMemo(
        () =>
            Object.entries(rowSelection).flatMap(([id, selected]) => {
                if (!selected) return [];
                const parsed = parseBossDBRowId(id);
                return parsed ? [parsed] : [];
            }),
        [rowSelection]
    );

    const table = useReactTable({
        data: rows,
        columns,
        getRowId: (row) =>
            row.channel
                ? bossDBRowId(row.collection, row.experiment, row.channel.name)
                : `${row.collection}${ROW_ID_SEPARATOR}${row.experiment}`,
        getCoreRowModel: getCoreRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        groupedColumnMode: false,
        enableSorting: false,
        enableMultiRowSelection: true,
        enableSubRowSelection: false,
        enableRowSelection: (row) => !isPlaceholderData && !row.getIsGrouped() && row.original.channel != null,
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
            pagination: { pageIndex: pageIndex, pageSize: dataTableFilters.pageSize },
            rowSelection,
            grouping: groupingState,
            expanded: true,
        },
    });

    const waitingForChannels = pageExperiments.length > 0 && loadingChannels;
    return {
        table,
        collections,
        experimentCount,
        hasFilters: Boolean(dataTableFilters.searchTerm),
        selectedChannels,
        isLoading: loadingProject || loadingExperiments || waitingForChannels,
        isFetching: fetchingExperiments || fetchingChannels,
        isError: isProjectError || isExperimentsError || isChannelsError,
    };
}

export default useBossDBTableState;
