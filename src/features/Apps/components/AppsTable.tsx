import { ProjectWorkflowDataTableCreateDateCell, ProjectWorkflowDataTableCreateDateHeader } from "@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableCreateDate";
import { ProjectWorkflowDataTableDatypeCell, ProjectWorkflowDataTableDatatypeHeader } from "@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableDatatype";
import { ProjectWorkflowDescriptionCell } from "@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableDescription";
import ProjectWorkflowDataTableFilterInput from "@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableFilterInput";
import ProjectWorkflowDataTablePagination from "@/features/ProjectWorkflowData/components/ProjectWorkflowDataTablePagination";
import { ProjectWorkflowDataTableSelectHeader, ProjectWorkflowDataTableSelectCell } from "@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableSelect";
import { ProjectWorkflowDataTableSizeCell } from "@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableSize";
import { ProjectWorkflowDataTableSubjectCell, ProjectWorkflowDataTableSubjectHeader } from "@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableSubject";
import { ProjectWorkflowDataTableTagsCell } from "@/features/ProjectWorkflowData/components/ProjectWorkflowDataTableTags";
import { IApp } from "@/models/App.model";
import { BoxProps, TableContainer, Thead, Tr, Th, Tbody, Td, IconButton, Box, Table, Heading, Text } from "@chakra-ui/react";
import { PaginationState, ColumnFiltersState, GroupingState, useReactTable, getCoreRowModel, getSortedRowModel, getPaginationRowModel, getFilteredRowModel, getGroupedRowModel, getExpandedRowModel, flexRender, createColumnHelper } from "@tanstack/react-table";
import { ChevronUpIcon, ChevronDownIcon } from "lucide-react";
import { useState, useMemo, useEffect } from "react";

const columnHelper = createColumnHelper<IApp>();

function AppsTable({
        apps,
    numTotalItems,
    sizeTotalItems,
    onSelectItems = () => {},
    stickyFooter = true,
    disabledIds,
    tableContainerProps = {},
}: {
    apps: IApp[];
    numTotalItems: number;
    sizeTotalItems: number;
    onSelectItems?: (rows: IApp[]) => void;
    stickyFooter?: boolean;
    disabledIds?: Set<string>;
    tableContainerProps?: BoxProps;
}) {
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [grouping, setGrouping] = useState<GroupingState>([]);

    const columns = useMemo(() => {
        return []
        //     columnHelper.display({
        //         id: 'select',
        //         size: 5,
        //         minSize: 5,
        //         maxSize: 5,
        //         header: ProjectWorkflowDataTableSelectHeader,
        //         cell: ProjectWorkflowDataTableSelectCell,
        //     }),
        //     columnHelper.accessor('meta.subject', {
        //         id: 'subject',
        //         size: 15,
        //         minSize: 15,
        //         maxSize: 15,
        //         cell: ProjectWorkflowDataTableSubjectCell,
        //         header: ProjectWorkflowDataTableSubjectHeader,
        //     }),
        //     columnHelper.accessor('datatype.name', {
        //         id: 'datatype',
        //         size: 20,
        //         minSize: 20,
        //         maxSize: 20,
        //         cell: ProjectWorkflowDataTableDatypeCell,
        //         header: ProjectWorkflowDataTableDatatypeHeader,
        //     }),
        //     columnHelper.accessor((val) => val.prov?.task?.name ?? '', {
        //         id: 'description',
        //         size: 10,
        //         enableGrouping: false,
        //         cell: ProjectWorkflowDescriptionCell,
        //         filterFn: 'includesString',
        //         header: () => (
        //             <Heading size="sm" color="initial">
        //                 Source
        //             </Heading>
        //         ),
        //     }),
        //     columnHelper.accessor('create_date', {
        //         id: 'Created',
        //         size: 10,
        //         minSize: 10,
        //         maxSize: 10,
        //         cell: ProjectWorkflowDataTableCreateDateCell,
        //         enableColumnFilter: false,
        //         header: ProjectWorkflowDataTableCreateDateHeader,
        //     }),
        //     columnHelper.accessor('size', {
        //         id: 'size',
        //         size: 10,
        //         minSize: 10,
        //         maxSize: 10,
        //         enableGrouping: false,
        //         cell: ProjectWorkflowDataTableSizeCell,
        //         aggregationFn: 'sum',
        //         enableColumnFilter: false,
        //         header: () => (
        //             <Heading size="sm" color="initial">
        //                 Size
        //             </Heading>
        //         ),
        //     }),
        //     columnHelper.accessor('tags', {
        //         id: 'tags',
        //         size: 20,
        //         minSize: 20,
        //         maxSize: 20,
        //         enableGrouping: false,
        //         filterFn: 'arrIncludesAll',
        //         meta: {
        //             filterVariant: 'select',
        //         },
        //         cell: ProjectWorkflowDataTableTagsCell,
        //         header: () => (
        //             <Heading size="sm" color="initial">
        //                 User Tags
        //             </Heading>
        //         ),
        //     }),
        // ];
    }, []);

    const data = useMemo(() => {
        return [...apps];
    }, [apps]);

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
            if (!disabledIds || !row.original._id) return true;
            return !disabledIds.has(row.original._id);
        },
        meta: {
            // disabledIds: disabledIds,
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
            tableContainerProps={tableContainerProps}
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
                                                // <ProjectWorkflowDataTableFilterInput column={header.column} />
                                                <></>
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
}

export default AppsTable;
