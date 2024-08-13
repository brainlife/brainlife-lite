import { IDatatypeDisplay } from '@/components/Datatype';
import ProjectWorkflowDataTablePagination from '@/features/ProjectWorkflowData/components/ProjectWorkflowDataTablePagination';
import { IBrainlifeLiteApp, IDataType } from '@/models/App.model';
import {
    Box,
    BoxProps,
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
    useReactTable,
} from '@tanstack/react-table';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AppsTableCreateDateCell, AppsTableCreateDateHeader } from './AppsTableCreateDate';
import { AppsTableDescriptionCell, AppsTableDescriptionHeader } from './AppsTableDescription';
import { AppsTableGithubCell, AppsTableGithubHeader } from './AppsTableGithub';
import AppsTableHeaderFilter from './AppsTableHeaderFilter';
import { AppsTableInputsCell, AppsTableInputsHeader } from './AppsTableInputs';
import { AppsTableNameCell, AppsTableNameHeader } from './AppsTableName';
import { AppsTableOutputsCell, AppsTableOutputsHeader } from './AppsTableOutputs';
import { AppsTableTagsCell, AppsTableTagsHeader } from './AppsTableTags';
import { AppsTableAppTypeCell, AppsTableAppTypeHeader } from './AppsTableAppType';

const columnHelper = createColumnHelper<IBrainlifeLiteApp>();

function AppsTable({
    apps,
    numTotalItems,
    onSelectItems,
    stickyFooter = true,
    disabledIds,
    tableContainerProps = {},
}: {
    apps: IBrainlifeLiteApp[];
    numTotalItems: number;
    onSelectItems?: (rows: IBrainlifeLiteApp[]) => void;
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
        const columns = [];

        if (onSelectItems) {
            columns.push(
                columnHelper.display({
                    id: 'select',
                    size: 5,
                    minSize: 5,
                    maxSize: 5,
                    // header: ProjectWorkflowDataTableSelectHeader,
                    // cell: ProjectWorkflowDataTableSelectCell,
                })
            );
        }

        columns.push(
            columnHelper.accessor('appType', {
                id: 'type',
                size: 10,
                minSize: 10,
                maxSize: 10,
                enableColumnFilter: false,
                cell: AppsTableAppTypeCell,
                header: AppsTableAppTypeHeader,
            }),
            columnHelper.accessor('name', {
                id: 'name',
                size: 15,
                minSize: 15,
                maxSize: 15,
                cell: AppsTableNameCell,
                header: AppsTableNameHeader,
                enableGrouping: false,
            }),
            columnHelper.accessor('desc', {
                id: 'Description',
                size: 15,
                minSize: 15,
                maxSize: 15,
                cell: AppsTableDescriptionCell,
                header: AppsTableDescriptionHeader,
                enableGrouping: false,
            }),
            columnHelper.accessor('inputs', {
                id: 'inputs',
                size: 10,
                minSize: 10,
                maxSize: 10,
                cell: AppsTableInputsCell,
                header: AppsTableInputsHeader,
                filterFn: (row, _columnId, filterValue) => {
                    const filters = filterValue as (IDatatypeDisplay & { _id: string })[];

                    return filters.every((filter) => {
                        return row.original.inputs.some((input) => (input.datatype as IDataType)?._id === filter._id);
                    });
                },
                meta: {
                    filterVariant: 'select-datatypes',
                },
                enableGrouping: false,
            }),
            columnHelper.accessor('outputs', {
                id: 'outputs',
                size: 10,
                minSize: 10,
                maxSize: 10,
                cell: AppsTableOutputsCell,
                header: AppsTableOutputsHeader,
                filterFn: (row, _columnId, filterValue) => {
                    const filters = filterValue as (IDatatypeDisplay & { _id: string })[];

                    return filters.every((filter) => {
                        return row.original.outputs.some(
                            (output) => (output.datatype as IDataType)?._id === filter._id
                        );
                    });
                },
                meta: {
                    filterVariant: 'select-datatypes',
                },
                enableGrouping: false,
            }),
            columnHelper.accessor('github', {
                id: 'branch',
                size: 10,
                minSize: 10,
                maxSize: 10,
                cell: AppsTableGithubCell,
                header: AppsTableGithubHeader,
                enableGrouping: false,
            }),
            columnHelper.accessor('create_date', {
                id: 'Created',
                size: 10,
                minSize: 10,
                maxSize: 10,
                cell: AppsTableCreateDateCell,
                header: AppsTableCreateDateHeader,
                enableColumnFilter: false,
                enableGrouping: false,
            }),
            columnHelper.accessor('tags', {
                id: 'Tags',
                size: 15,
                minSize: 15,
                maxSize: 15,
                cell: AppsTableTagsCell,
                header: AppsTableTagsHeader,
                filterFn: 'arrIncludesAll',
                meta: {
                    filterVariant: 'select-tags',
                },
                enableGrouping: false,
            })
        );

        return columns;
    }, [onSelectItems]);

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
        table.setGrouping(['type']);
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
                        <StatLabel fontSize="xs">Total Apps</StatLabel>
                        <Box>
                            <StatNumber mr="2">{numTotalItems}</StatNumber>
                        </Box>
                    </Stat>
                </Box>
            }
            table={table}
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
                                            {header.column.getCanFilter() ? (
                                                <AppsTableHeaderFilter column={header.column} />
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

export default AppsTable;
