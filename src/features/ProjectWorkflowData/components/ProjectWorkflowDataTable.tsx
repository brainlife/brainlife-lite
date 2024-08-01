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
import { Box, IconButton, Table, TableContainer, Tbody, Td, Text, Th, Thead, Tr } from '@chakra-ui/react';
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
import { useEffect, useMemo, useState } from 'react';

declare module '@tanstack/table-core' {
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
        filterVariant?: 'text' | 'range' | 'select';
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
}: {
    datasets: IDataset[];
    numTotalItems: number;
    sizeTotalItems: number;
    onSelectItems: (rows: IDataset[]) => void;
    stickyFooter?: boolean;
    disabledDatasetIds?: Set<string>;
}) {
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [grouping, setGrouping] = useState<GroupingState>([]);

    const columns = useMemo(() => {
        return [
            columnHelper.display({
                id: 'select',
                size: 20,
                header: ProjectWorkflowDataTableSelectHeader,
                cell: ProjectWorkflowDataTableSelectCell,
            }),
            columnHelper.accessor('meta.subject', {
                id: 'subject',
                size: 130,
                cell: ProjectWorkflowDataTableSubjectCell,
                header: ProjectWorkflowDataTableSubjectHeader,
            }),
            columnHelper.accessor('datatype.name', {
                id: 'datatype',
                size: 180,
                cell: ProjectWorkflowDataTableDatypeCell,
                header: ProjectWorkflowDataTableDatatypeHeader,
            }),
            columnHelper.accessor((val) => val.prov?.task?.name ?? '', {
                id: 'description',
                size: 260,
                enableGrouping: false,
                cell: ProjectWorkflowDescriptionCell,
                filterFn: 'includesString',
                header: () => 'Source',
            }),
            columnHelper.accessor('create_date', {
                id: 'date created',
                size: 120,
                cell: ProjectWorkflowDataTableCreateDateCell,
                enableColumnFilter: false,
                header: ProjectWorkflowDataTableCreateDateHeader,
            }),
            columnHelper.accessor('size', {
                id: 'size',
                size: 60,
                enableGrouping: false,
                cell: ProjectWorkflowDataTableSizeCell,
                aggregationFn: 'sum',
                enableColumnFilter: false,
                header: () => 'Size',
            }),
            columnHelper.accessor('tags', {
                id: 'tags',
                size: 250,
                enableGrouping: false,
                filterFn: 'arrIncludesAll',
                meta: {
                    filterVariant: 'select',
                },
                cell: ProjectWorkflowDataTableTagsCell,
            }),
        ];
    }, []);

    const data = useMemo(() => {
        return [...datasets];
    }, [datasets]);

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
        onSelectItems(selectedRows.map((row) => row.original));
    }, [onSelectItems, selectedRows]);

    return (
        <ProjectWorkflowDataTablePagination
            stickyFooter={stickyFooter}
            rowsPerPage={table.getState().pagination.pageSize}
            pageIndex={table.getState().pagination.pageIndex}
            totalPages={table.getPageCount()}
            numTotalItems={numTotalItems}
            sizeTotalItems={sizeTotalItems}
            onPaginate={(index) => {
                table.setPageIndex(index);
            }}
            onRowsPerPageChange={(rowsPerPage) => {
                table.setPageSize(rowsPerPage);
            }}
            table={table}
        >
            <TableContainer bgColor="gray.50" borderRadius="md">
                <Table size="sm">
                    <Thead>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <Tr key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <Th fontSize="md" key={header.id}>
                                        <Box
                                            py="4"
                                            display="flex"
                                            flexDirection="column"
                                            width={`${header.column.getSize()}px`}
                                        >
                                            {flexRender(header.column.columnDef.header, header.getContext())}
                                            {header.column.getCanFilter() ? (
                                                <ProjectWorkflowDataTableFilterInput column={header.column} />
                                            ) : (
                                                <Box h="56px" w="100%"></Box>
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
                                        <Box width={`${cell.column.getSize()}px`} display="flex" alignItems="center">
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
