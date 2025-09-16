import DatasetModal from '@/components/DatasetModal/DatasetModal';
import TableFilterHeader from '@/components/TableFilterHeader';
import TablePagination from '@/components/TablePagination';
import { IDatatypeDisplayWithId } from '@/features/Apps/components/AppsTableHeaderFilterDatatypes';
import { IDataType } from '@/models/App.model';
import themeMui from '@/themeMui';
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
import { IDataset } from '@models/Dataset.model';
import { ThemeProvider } from '@mui/material';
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
    RowData,
    SortingState,
    useReactTable,
} from '@tanstack/react-table';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { useEffect, useMemo, useState } from 'react';
import { DataTableAction } from './DataTableAction';
import { DataTableCreateDateCell, DataTableCreateDateHeader } from './DataTableCreateDate';
import { DataTableDatatypeHeader, DataTableDatypeCell } from './DataTableDatatype';
import { DataTableDescriptionCell } from './DataTableDescription';
import { DataTableSelectCell, DataTableSelectHeader } from './DataTableSelect';
import { DataTableSizeCell, DataTableSizeHeader } from './DataTableSize';
import { DataTableSubjectCell, DataTableSubjectHeader } from './DataTableSubject';
import { DataTableTagsCell } from './DataTableTags';
import DataTableHeaderActions from './DataTableHeaderActions';

// This declare module statement affects all files
declare module '@tanstack/table-core' {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface TableMeta<TData extends RowData> {
        disabledDatasetIds?: Set<string>; // just for AppsTable and DataTable
        datatypesMap?: Map<string, IDataType>;
    }
}

export interface IDataTableNavigation {
    rowsPerPage?: number;
    pageIndex?: number;
}

const columnHelper = createColumnHelper<IDataset>();

function DataTable({
    datasets,
    numTotalItems,
    sizeTotalItems,
    onSelectItems,
    stickyFooter = true,
    disabledDatasetIds,
    tableContainerProps = {},
    enableTableRowSelectActions = false,
}: {
    datasets: IDataset[];
    numTotalItems: number;
    sizeTotalItems: number;
    onSelectItems?: (rows: IDataset[]) => void;
    stickyFooter?: boolean;
    disabledDatasetIds?: Set<string>;
    tableContainerProps?: BoxProps;
    enableTableRowSelectActions?: boolean;
}) {
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 20,
    });
    const [datasetModalState, setDatasetModalState] = useState<{
        isOpen: boolean;
        datasetId?: string;
    }>({
        isOpen: false,
        datasetId: undefined,
    });
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [grouping, setGrouping] = useState<GroupingState>([]);
    const [sorting, setSorting] = useState<SortingState>([]);

    const columns = useMemo(() => {
        const columns = [];

        if (onSelectItems) {
            columns.push(
                columnHelper.display({
                    id: 'select',
                    size: 5,
                    minSize: 5,
                    maxSize: 5,
                    header: DataTableSelectHeader,
                    cell: DataTableSelectCell,
                    filterFn: (row) => {
                        if (!disabledDatasetIds) return true;
                        return !disabledDatasetIds.has(row.original._id || '');
                    },
                })
            );
        }

        columns.push(
            columnHelper.accessor(
                ({ meta }) => {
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
            columnHelper.accessor('datatype.name', {
                id: 'datatype',
                size: 15,
                minSize: 15,
                maxSize: 15,
                cell: DataTableDatypeCell,
                header: DataTableDatatypeHeader,
                meta: {
                    filterVariant: 'data-select-datatypes',
                },
                filterFn: (row, _columnId, filterValue) => {
                    const filters = filterValue as IDatatypeDisplayWithId[];

                    return filters.every((filter) => {
                        return (row.original.datatype as IDataType)._id === filter._id;
                    });
                },
            }),
            columnHelper.accessor((val) => val.prov?.task?.name ?? '', {
                id: 'description',
                size: 10,
                minSize: 10,
                maxSize: 10,
                enableGrouping: false,
                cell: DataTableDescriptionCell,
                filterFn: 'includesString',
                header: () => <Heading size="sm">Source</Heading>,
                meta: {
                    filterVariant: 'text',
                },
            }),
            columnHelper.accessor('create_date', {
                id: 'created',
                size: 10,
                minSize: 10,
                maxSize: 10,
                cell: DataTableCreateDateCell,
                enableColumnFilter: false,
                header: DataTableCreateDateHeader,
                sortingFn: 'datetime',
            }),
            columnHelper.accessor('size', {
                id: 'size',
                size: 10,
                minSize: 10,
                maxSize: 10,
                enableGrouping: false,
                cell: DataTableSizeCell,
                aggregationFn: 'sum',
                enableColumnFilter: false,
                header: DataTableSizeHeader,
                enableSorting: true,
                sortingFn: 'alphanumeric',
            }),
            columnHelper.accessor('tags', {
                id: 'tags',
                size: 15,
                minSize: 15,
                maxSize: 15,
                enableGrouping: false,
                filterFn: 'arrIncludesSome',
                meta: {
                    filterVariant: 'data-select-tags',
                },
                cell: DataTableTagsCell,
                header: () => <Heading size="sm">Annotations</Heading>,
            }),
            columnHelper.display({
                id: 'actions',
                size: 15,
                minSize: 15,
                maxSize: 15,
                header: () => <></>,
                cell: DataTableAction,
            })
        );

        return columns;
    }, [disabledDatasetIds, onSelectItems]);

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
        enableRowSelection: (row) => {
            if (!disabledDatasetIds || !row.original._id) return true;
            return !disabledDatasetIds.has(row.original._id);
        },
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

        if (onSelectItems) table.getColumn('select')?.setFilterValue(true);
    }, [onSelectItems, table]);

    const selectedRows = table.getSelectedRowModel().flatRows;
    useEffect(() => {
        if (onSelectItems) {
            onSelectItems(selectedRows.map((row) => row.original));
        }
    }, [onSelectItems, selectedRows]);
    const selectedSize = useMemo(() => {
        return selectedRows.reduce((acc, curr) => acc + (curr.original?.size || 0), 0);
    }, [selectedRows]);

    const handleToggleShowDisabledColumns = () => {
        const column = table.getColumn('select');
        if (column?.getIsFiltered()) {
            column.setFilterValue(undefined);
        } else {
            // its a custom filter value so passing this as an argument should not do anything
            column!.setFilterValue(true);
        }
    };

    return (
        <TablePagination
            hasDisabledItems={!!disabledDatasetIds}
            stickyFooter={stickyFooter}
            rowsPerPage={table.getState().pagination.pageSize}
            pageIndex={table.getState().pagination.pageIndex}
            totalPages={table.getPageCount()}
            numTotalItems={numTotalItems}
            onToggleShowDisabledColumns={handleToggleShowDisabledColumns}
            onPaginate={(index) => {
                table.setPageIndex(index);
            }}
            onRowsPerPageChange={(rowsPerPage) => {
                table.setPageSize(rowsPerPage);
            }}
            tableContainerProps={tableContainerProps}
            actions={
                enableTableRowSelectActions && (
                    <DataTableHeaderActions
                        selectedItems={selectedRows}
                        table={table}
                        showActions={enableTableRowSelectActions}
                    />
                )
            }
            SummaryFooterComponent={
                <Stat>
                    <StatLabel fontSize="xs">Total Datasets</StatLabel>
                    <StatNumber mr="2" fontSize="sm">
                        {selectedRows.length > 0 ? (
                            <>
                                {selectedRows.length} of {numTotalItems} ({prettyBytes(selectedSize)})
                            </>
                        ) : (
                            <>
                                {numTotalItems} ({prettyBytes(sizeTotalItems)})
                            </>
                        )}
                    </StatNumber>
                </Stat>
            }
            table={table}
        >
            <TableContainer bgColor="gray.50" width="100%" borderRadius="md" overflowX="auto">
                <ThemeProvider theme={themeMui}>
                    <DatasetModal
                        open={datasetModalState.isOpen}
                        datasetId={datasetModalState.datasetId}
                        onClose={() => setDatasetModalState({ isOpen: false, datasetId: undefined })}
                    />
                </ThemeProvider>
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
                            <Tr
                                key={row.id}
                                bgColor={row.getIsGrouped() ? 'gray.100' : 'gray.50'}
                                _hover={{
                                    bgColor: row.getIsGrouped() ? '' : 'gray.200',
                                    cursor: row.getIsGrouped() ? '' : 'pointer',
                                }}
                                _active={{ bgColor: row.getIsGrouped() ? '' : 'gray.300' }}
                                onClick={() => {
                                    if (row.getIsGrouped()) return;
                                    setDatasetModalState({
                                        isOpen: true,
                                        datasetId: row.original._id,
                                    });
                                }}
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <Td
                                        key={cell.id}
                                        onClick={(e) => {
                                            if (cell.column.id === 'select' || cell.column.id === 'actions') {
                                                e.stopPropagation();
                                            }
                                        }}
                                    >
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

export default DataTable;
