import {
    DataTableDatatypeHeader,
    DataTableDatypeCell,
} from '@/features/ProjectWorkflowData/components/DataTableDatatype';
import {
    DataTableSubjectCell,
    DataTableSubjectHeader,
} from '@/features/ProjectWorkflowData/components/DataTableSubject';
import { DataTableTagsCell } from '@/features/ProjectWorkflowData/components/DataTableTags';
import { ICollectionDataset } from '@/models/Dataset.model';
import { useEffect, useMemo, useState } from 'react';
import TableFilterHeader from '@/components/TableFilterHeader';
import TablePagination from '@/components/TablePagination';
import { IDatatypeDisplayWithId } from '@/features/Apps/components/AppsTableHeaderFilterDatatypes';
import { IDataType } from '@/models/App.model';
import {
    Box,
    BoxProps,
    Heading,
    IconButton,
    Stat,
    StatLabel,
    StatNumber,
    Table,
    TableContainer,
    Tbody,
    Td,
    Text,
    Th,
    Thead,
    Tr,
} from '@chakra-ui/react';
import {
    ColumnFiltersState,
    createColumnHelper,
    flexRender,
    getCoreRowModel,
    getExpandedRowModel,
    getFilteredRowModel,
    getGroupedRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    GroupingState,
    PaginationState,
    SortingState,
    useReactTable,
} from '@tanstack/react-table';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';

const columnHelper = createColumnHelper<ICollectionDataset>();

function CollectionsDataTable({
    datasets,
    numTotalItems,
    stickyFooter = true,
    disabledDatasetIds,
    tableContainerProps = {},
}: {
    datasets: ICollectionDataset[];
    numTotalItems: number;
    stickyFooter?: boolean;
    disabledDatasetIds?: Set<string>;
    tableContainerProps?: BoxProps;
}) {
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 20,
    });
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [grouping, setGrouping] = useState<GroupingState>([]);
    const [sorting, setSorting] = useState<SortingState>([]);

    const columns = useMemo(() => {
        const columns = [];

        columns.push(
            columnHelper.accessor(
                ({ dataset }) => {
                    const meta = dataset?.meta;
                    const sessionString = meta?.session ? ` / ${meta?.session}` : '';
                    return `${meta?.subject || ''}${sessionString}`;
                },
                {
                    id: 'subjectSession',
                    size: 15,
                    minSize: 15,
                    maxSize: 15,
                    cell: DataTableSubjectCell,
                    header: DataTableSubjectHeader,
                    enableSorting: true,
                    sortingFn: 'text',
                    meta: {
                        filterVariant: 'text',
                    },
                }
            ),
            columnHelper.accessor('dataset.datatype.name', {
                id: 'datatype',
                size: 20,
                minSize: 20,
                maxSize: 20,
                cell: DataTableDatypeCell,
                header: DataTableDatatypeHeader,
                meta: {
                    filterVariant: 'collection-data-table-select-datatypes',
                },
                filterFn: (row, _columnId, filterValue) => {
                    const filters = filterValue as IDatatypeDisplayWithId[];

                    return filters.every((filter) => {
                        return (row.original.dataset?.datatype as IDataType)._id === filter._id;
                    });
                },
            }),
            columnHelper.accessor('dataset.tags', {
                id: 'tags',
                size: 15,
                minSize: 15,
                maxSize: 15,
                enableGrouping: false,
                filterFn: 'arrIncludesSome',
                meta: {
                    filterVariant: 'collection-data-table-select-tags',
                },
                cell: DataTableTagsCell,
                header: () => <Heading size="sm">Tags</Heading>,
            })
        );

        return columns;
    }, []);

    const data = useMemo(() => datasets, [datasets]);

    const table = useReactTable({
        data: data,
        columns: columns,
        onSortingChange: setSorting,
        onGroupingChange: setGrouping,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        onColumnFiltersChange: setColumnFilters,
        groupedColumnMode: false,
        meta: {
            disabledDatasetIds: disabledDatasetIds,
        },
        enableSubRowSelection: true,
        state: {
            pagination: pagination,
            columnFilters: columnFilters,
            grouping: grouping,
            sorting: sorting,
        },
        initialState: {
            expanded: true,
        },
    });

    useEffect(() => {
        table.setGrouping(['subjectSession']);
        table.setSorting([{ id: 'subjectSession', desc: false }]);
    }, [table]);

    return (
        <TablePagination
            stickyFooter={stickyFooter}
            rowsPerPage={table.getState().pagination.pageSize}
            pageIndex={table.getState().pagination.pageIndex}
            totalPages={table.getPageCount()}
            numTotalItems={numTotalItems}
            onPaginate={(index) => {
                table.setPageIndex(index);
            }}
            onRowsPerPageChange={(rowsPerPage) => {
                table.setPageSize(rowsPerPage);
            }}
            tableContainerProps={tableContainerProps}
            SummaryFooterComponent={
                <Box ml="auto">
                    <Stat size="xs">
                        <StatLabel fontSize="xs">Total Data Objects</StatLabel>
                        <Box>
                            <StatNumber mr="2">{numTotalItems}</StatNumber>
                        </Box>
                    </Stat>
                </Box>
            }
            table={table}
        >
            <TableContainer bgColor="gray.50" width="100%" borderRadius="md" overflowX="auto">
                <Table size="sm" style={{ tableLayout: 'fixed', minWidth: '900px' }}>
                    <Thead>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <Tr key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <Th fontSize="md" key={header.id} py="0" width={`${header.column.getSize()}%`}>
                                        <Box py="2" display="flex" flexDirection="column">
                                            {flexRender(header.column.columnDef.header, header.getContext())}
                                            <TableFilterHeader column={header.column} />
                                        </Box>
                                    </Th>
                                ))}
                            </Tr>
                        ))}
                    </Thead>
                    <Tbody>
                        {table.getRowModel().rows.map((row) => (
                            <Tr key={row.id}>
                                {row.getVisibleCells().map((cell) => (
                                    <Td key={cell.id} bgColor={row.getIsGrouped() ? 'gray.100' : 'gray.50'}>
                                        <Box display="flex" alignItems="center">
                                            {cell.getIsGrouped() ? (
                                                <>
                                                    {row.getIsExpanded() ? (
                                                        <IconButton
                                                            onClick={row.getToggleExpandedHandler()}
                                                            aria-label="collapse"
                                                            size="xs"
                                                            mr="2"
                                                            color="secondary"
                                                            icon={<ChevronUpIcon />}
                                                        />
                                                    ) : (
                                                        <IconButton
                                                            onClick={row.getToggleExpandedHandler()}
                                                            aria-label="expand"
                                                            size="xs"
                                                            color="secondary"
                                                            mr="2"
                                                            icon={<ChevronDownIcon />}
                                                        />
                                                    )}
                                                    <Text mr="2" color="secondary">
                                                        ({row.subRows.length})
                                                    </Text>
                                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                </>
                                            ) : (
                                                flexRender(cell.column.columnDef.cell, cell.getContext())
                                            )}
                                        </Box>
                                    </Td>
                                ))}
                            </Tr>
                        ))}
                    </Tbody>
                </Table>
            </TableContainer>
        </TablePagination>
    );
}

export default CollectionsDataTable;
