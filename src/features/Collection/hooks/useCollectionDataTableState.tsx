import { useCollectionNavigation } from '@/features/Collections/contexts/CollectionNavigationContext';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import useGetDatasetsForCollection from '@/domains/collection/useGetDatasetsForCollection';
import { ICollectionDataset } from '@/domains/dataset/Dataset.model';
import { useQuery } from '@tanstack/react-query';
import {
    CellContext,
    HeaderContext,
    Table,
    createColumnHelper,
    getCoreRowModel,
    getExpandedRowModel,
    getGroupedRowModel,
    useReactTable,
} from '@tanstack/react-table';
import { useEffect, useMemo } from 'react';
import { paginateItems } from '@/features/Collections/Collections.helpers';
import {
    SUBJECT_SESSION_COLUMN_ID,
    filterCollectionDatasets,
    groupDatasetsBySubjectSession,
    subjectSessionLabel,
} from '../Collection.helpers';
import CollectionDataTableDatatypeCell from '../components/CollectionDataTableDatatypeCell';
import CollectionsDataTableAnnotationsCell from '../components/CollectionsDataTableAnnotationsCell';
import CollectionsDataTableCell from '../components/CollectionsDataTableCell';
import CollectionsDataTableHeader from '../components/CollectionsDataTableHeader';

export type CollectionTableInstance = Table<ICollectionDataset>;
export type CollectionTableCellContext<TValue = unknown> = CellContext<ICollectionDataset, TValue>;
export type CollectionTableHeaderContext<TValue = unknown> = HeaderContext<ICollectionDataset, TValue>;

const columnHelper = createColumnHelper<ICollectionDataset>();
const groupingState = [SUBJECT_SESSION_COLUMN_ID];
const defaultColumn = { enableGrouping: false };
const emptyRows: ICollectionDataset[] = [];

function useCollectionDataTableState() {
    const { collectionId, dataTableFilters, updateDataTableFilter } = useCollectionNavigation();
    const {
        data: collectionDatasets,
        isLoading: datasetsLoading,
        isFetching,
        isError,
    } = useGetDatasetsForCollection(collectionId);
    const { data: datatypesMap, isLoading: datatypesLoading } = useQuery(datatypeQueries.datatypeMap());

    const datasets = collectionDatasets ?? emptyRows;
    const filteredDatasets = useMemo(
        () => filterCollectionDatasets(datasets, dataTableFilters.searchTerm, dataTableFilters.datatype),
        [dataTableFilters.datatype, dataTableFilters.searchTerm, datasets]
    );
    const groups = useMemo(() => groupDatasetsBySubjectSession(filteredDatasets), [filteredDatasets]);
    const groupCount = groups.length;
    const pageCount = groupCount === 0 ? 0 : Math.ceil(groupCount / dataTableFilters.pageSize);
    const pageIndex = pageCount === 0 ? 0 : Math.min(dataTableFilters.pageIndex, pageCount - 1);
    const pageGroups = useMemo(
        () => paginateItems(groups, pageIndex, dataTableFilters.pageSize),
        [dataTableFilters.pageSize, groups, pageIndex]
    );
    const rows = useMemo(() => pageGroups.flat(), [pageGroups]);

    useEffect(() => {
        if (pageCount > 0 && dataTableFilters.pageIndex > pageCount - 1) {
            updateDataTableFilter({ pageIndex: pageCount - 1 }, { replace: true });
        }
    }, [dataTableFilters.pageIndex, pageCount, updateDataTableFilter]);

    const datatypeOptions = useMemo(() => {
        const ids = new Set<string>();
        for (const item of datasets) {
            if (item.dataset?.datatype) ids.add(item.dataset.datatype);
        }
        return Array.from(ids)
            .map((id) => ({
                id,
                label: datatypesMap?.get(id)?.datatype.name || id,
            }))
            .sort((left, right) => left.label.localeCompare(right.label));
    }, [datasets, datatypesMap]);

    const columns = useMemo(
        () => [
            columnHelper.accessor((row) => subjectSessionLabel(row), {
                id: SUBJECT_SESSION_COLUMN_ID,
                header: CollectionsDataTableHeader,
                cell: CollectionsDataTableCell,
                enableGrouping: true,
            }),
            columnHelper.accessor((row) => row.dataset?.datatype ?? '', {
                id: 'Datatype',
                size: 250,
                header: CollectionsDataTableHeader,
                cell: CollectionDataTableDatatypeCell,
            }),
            columnHelper.accessor((row) => row.dataset?.tags ?? [], {
                id: 'Annotations',
                header: CollectionsDataTableHeader,
                cell: CollectionsDataTableAnnotationsCell,
            }),
        ],
        []
    );

    const table = useReactTable({
        data: rows,
        columns,
        getRowId: (row, index) => row._id || `${subjectSessionLabel(row)}-${index}`,
        getCoreRowModel: getCoreRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        groupedColumnMode: false,
        enableSorting: false,
        manualFiltering: true,
        manualPagination: true,
        autoResetExpanded: false,
        pageCount,
        rowCount: groupCount,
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
        state: {
            pagination: { pageIndex, pageSize: dataTableFilters.pageSize },
            grouping: groupingState,
            expanded: true,
        },
    });

    return {
        table,
        isLoading: datasetsLoading || datatypesLoading,
        isFetching,
        isError,
        groupCount,
        datatypeOptions,
        hasFilters: Boolean(dataTableFilters.searchTerm || dataTableFilters.datatype),
    };
}

export default useCollectionDataTableState;
