import TableFilterHeader from '@/components/TableFilterHeader';
import TablePagination from '@/components/TablePagination';
import { IDataType } from '@/models/App.model';
import { ICollection } from '@/models/Collection.model';
import {
    Box,
    BoxProps,
    Stat,
    StatLabel,
    StatNumber,
    Table,
    TableContainer,
    Tbody,
    Td,
    Th,
    Thead,
    Tr,
} from '@chakra-ui/react';
import {
    ColumnFiltersState,
    createColumnHelper,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    PaginationState,
    SortingState,
    useReactTable,
} from '@tanstack/react-table';
import { useMemo, useState } from 'react';
import { CollectionsTableStatsCell, CollectionsTableStatsHeader } from './CollectionsTableStats';
import { IDatatypeDisplayWithId } from '@/features/Apps/components/AppsTableHeaderFilterDatatypes';
import { useNavigate } from 'react-router-dom';
import { CollectionsTableNameCell, CollectionsTableNameHeader } from './CollectionsTableName';
import { CollectionsTableAuthorsCell, CollectionsTableAuthorsHeader } from './CollectionsTableAuthor';
import { CollectionsTableDatatypesCell, CollectionsTableDatatypesHeader } from './CollectionsTableDatatypes';

const columnHelper = createColumnHelper<ICollection>();

function CollectionsTable({
    collections,
    datatypesMap,
    numTotalItems,
}: {
    collections: ICollection[];
    datatypesMap: Map<string, IDataType>;
    numTotalItems: number;
    tableContainerProps?: BoxProps;
}) {
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 20,
    });
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [sorting, setSorting] = useState<SortingState>([]);
    const navigate = useNavigate();

    const columns = useMemo(() => {
        return [
            columnHelper.accessor(({ dataset_description }) => dataset_description?.Name, {
                id: 'name',
                cell: CollectionsTableNameCell,
                header: CollectionsTableNameHeader,
                size: 30,
                minSize: 30,
                maxSize: 30,
                meta: {
                    filterVariant: 'text',
                },
            }),
            columnHelper.accessor(({ dataset_description }) => dataset_description?.Authors, {
                id: 'authors',
                cell: CollectionsTableAuthorsCell,
                header: CollectionsTableAuthorsHeader,
                size: 30,
                minSize: 30,
                maxSize: 30,
                filterFn: (row, _columnId, filterValue) => {
                    const filter = filterValue as string;

                    return (row.original.dataset_description?.Authors || []).some((author) =>
                        author.toLocaleLowerCase().includes(filter.toLocaleLowerCase())
                    );
                },
                meta: {
                    filterVariant: 'text',
                },
            }),
            columnHelper.accessor('stats.datatypes', {
                id: 'datatypes',
                cell: CollectionsTableDatatypesCell,
                header: CollectionsTableDatatypesHeader,
                size: 20,
                minSize: 20,
                maxSize: 20,
                meta: {
                    filterVariant: 'collection-select-datatypes',
                },
                filterFn: (row, _columnId, filterValue) => {
                    const filters = filterValue as IDatatypeDisplayWithId[];
                    const datatypes = Object.keys(row.original.stats?.datatypes || {});

                    return filters.every((filter) => {
                        return datatypes.some((datatype) => datatype === filter._id);
                    });
                },
            }),
            columnHelper.display({
                id: 'display',
                cell: CollectionsTableStatsCell,
                header: CollectionsTableStatsHeader,
                size: 10,
                minSize: 10,
                maxSize: 10,
            }),
        ];
    }, []);

    const data = useMemo(() => {
        return [...collections];
    }, [collections]);

    const table = useReactTable({
        data: data,
        columns: columns,
        onSortingChange: setSorting,
        onPaginationChange: setPagination,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        meta: {
            datatypesMap: datatypesMap,
        },
        state: {
            pagination: pagination,
            columnFilters: columnFilters,
            sorting: sorting,
        },
    });

    return (
        <TablePagination
            stickyFooter={true}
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
            table={table}
            showGrouping={false}
            SummaryFooterComponent={
                <Box ml="auto">
                    <Stat size="xs">
                        <StatLabel fontSize="xs">Total Collections</StatLabel>
                        <Box>
                            <StatNumber mr="2">{numTotalItems}</StatNumber>
                        </Box>
                    </Stat>
                </Box>
            }
        >
            <TableContainer bgColor="gray.50" width="100%" borderRadius="md" overflowX="auto" overflowY="initial">
                <Table size="sm" overflowY="initial" style={{ tableLayout: 'fixed', minWidth: '900px' }}>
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
                            <Tr
                                key={row.id}
                                _hover={{ bgColor: 'gray.100', cursor: 'pointer' }}
                                onClick={() => {
                                    navigate(`/collections/${row.original._id}`);
                                }}
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <Td key={cell.id} py="0">
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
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

export default CollectionsTable;
