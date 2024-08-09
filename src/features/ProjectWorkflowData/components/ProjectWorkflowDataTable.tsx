import {
    ProjectWorkflowDataTableCreateDateCell,
    ProjectWorkflowDataTableCreateDateHeader,
} from '@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableCreateDate';
import {
    ProjectWorkflowDataTableDatatypeHeader,
    ProjectWorkflowDataTableDatypeCell,
} from '@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableDatatype';
import { ProjectWorkflowDescriptionCell } from '@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableDescription';
import ProjectWorkflowDataTableFilterInput from '@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableFilterInput';
import ProjectWorkflowDataTablePagination from '@/features/ProjectWorkflowData/components/ProjectWorkflowDataTablePagination';
import {
    ProjectWorkflowDataTableSelectCell,
    ProjectWorkflowDataTableSelectHeader,
} from '@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableSelect';
import { ProjectWorkflowDataTableSizeCell } from '@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableSize';
import {
    ProjectWorkflowDataTableSubjectCell,
    ProjectWorkflowDataTableSubjectHeader,
} from '@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableSubject';
import { ProjectWorkflowDataTableTagsCell } from '@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableTags';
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
    useReactTable,
} from '@tanstack/react-table';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { useEffect, useMemo, useState } from 'react';

declare module '@tanstack/table-core' {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface TableMeta<TData extends RowData> {
        disabledDatasetIds?: Set<string>;
    }
}

export interface IProjectWorkflowDataTableNavigation {
    rowsPerPage?: number;
    pageIndex?: number;
}

//allows us to define custom properties for our columns
declare module '@tanstack/react-table' {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface ColumnMeta<TData extends RowData, TValue> {
        filterVariant?: 'text' | 'range' | 'select-tags' | 'select-datatypes';
    }
}

const columnHelper = createColumnHelper<IDataset>();

function ProjectWorkflowDataTable({
    datasets,
    numTotalItems,
    sizeTotalItems,
    onSelectItems,
    stickyFooter = true,
    disabledDatasetIds,
    tableContainerProps = {},
}: {
    datasets: IDataset[];
    numTotalItems: number;
    sizeTotalItems: number;
    onSelectItems?: (rows: IDataset[]) => void;
    stickyFooter?: boolean;
    disabledDatasetIds?: Set<string>;
    tableContainerProps?: BoxProps;
}) {
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [grouping, setGrouping] = useState<GroupingState>([]);

    const columns = useMemo(() => {
        const columns = [];

        if (onSelectItems) {
            columns.push(
                columnHelper.display({
                    id: 'select',
                    size: 5,
                    minSize: 5,
                    maxSize: 5,
                    header: ProjectWorkflowDataTableSelectHeader,
                    cell: ProjectWorkflowDataTableSelectCell,
                })
            );
        }

        columns.push(
            columnHelper.accessor('meta.subject', {
                id: 'subject',
                size: 15,
                minSize: 15,
                maxSize: 15,
                cell: ProjectWorkflowDataTableSubjectCell,
                header: ProjectWorkflowDataTableSubjectHeader,
            }),
            columnHelper.accessor('datatype.name', {
                id: 'datatype',
                size: 20,
                minSize: 20,
                maxSize: 20,
                cell: ProjectWorkflowDataTableDatypeCell,
                header: ProjectWorkflowDataTableDatatypeHeader,
            }),
            columnHelper.accessor((val) => val.prov?.task?.name ?? '', {
                id: 'description',
                size: 10,
                enableGrouping: false,
                cell: ProjectWorkflowDescriptionCell,
                filterFn: 'includesString',
                header: () => (
                    <Heading size="sm" color="initial">
                        Source
                    </Heading>
                ),
            }),
            columnHelper.accessor('create_date', {
                id: 'Created',
                size: 10,
                minSize: 10,
                maxSize: 10,
                cell: ProjectWorkflowDataTableCreateDateCell,
                enableColumnFilter: false,
                header: ProjectWorkflowDataTableCreateDateHeader,
            }),
            columnHelper.accessor('size', {
                id: 'size',
                size: 10,
                minSize: 10,
                maxSize: 10,
                enableGrouping: false,
                cell: ProjectWorkflowDataTableSizeCell,
                aggregationFn: 'sum',
                enableColumnFilter: false,
                header: () => (
                    <Heading size="sm" color="initial">
                        Size
                    </Heading>
                ),
            }),
            columnHelper.accessor('tags', {
                id: 'tags',
                size: 20,
                minSize: 20,
                maxSize: 20,
                enableGrouping: false,
                filterFn: 'arrIncludesSome',
                meta: {
                    filterVariant: 'select-tags',
                },
                cell: ProjectWorkflowDataTableTagsCell,
                header: () => (
                    <Heading size="sm" color="initial">
                        Tags
                    </Heading>
                ),
            })
        );

        return columns;
    }, [onSelectItems]);

    const data = useMemo(() => datasets, [datasets]);

    const table = useReactTable({
        data: data,
        columns: columns,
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
        },
        initialState: {
            expanded: true,
        },
    });

    useEffect(() => {
        table.setGrouping(['subject']);
    }, [table]);

    const selectedRows = table.getSelectedRowModel().flatRows;
    useEffect(() => {
        if (onSelectItems) {
            onSelectItems(selectedRows.map((row) => row.original));
        }
    }, [onSelectItems, selectedRows]);

    return (
        <ProjectWorkflowDataTablePagination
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
                            <Box>
                                <StatNumber mr="2">
                                    {numTotalItems} ({prettyBytes(sizeTotalItems)})
                                </StatNumber>
                            </Box>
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
                                            {header.column.getCanFilter() ? (
                                                <ProjectWorkflowDataTableFilterInput column={header.column} />
                                            ) : (
                                                <Box h="32px" my="8px" w="100%"></Box>
                                            )}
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
        </ProjectWorkflowDataTablePagination>
    );
}

export default ProjectWorkflowDataTable;
