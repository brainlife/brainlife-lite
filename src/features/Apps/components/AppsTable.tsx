import { IDatatypeDisplay } from '@/components/Datatype';
import TablePagination from '@/components/TablePagination';
import { IApp, IBrainlifeLiteApp, IDataType } from '@/models/App.model';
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
    RowSelectionState,
    SortingState,
    useReactTable,
} from '@tanstack/react-table';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import { memo, useEffect, useMemo, useState } from 'react';
import { AppsTableAppTypeCell, AppsTableAppTypeHeader } from './AppsTableAppType';
import { AppsTableDescriptionCell, AppsTableDescriptionHeader } from './AppsTableDescription';
import { AppsTableGithubCell, AppsTableGithubHeader } from './AppsTableGithub';
import AppsTableHeaderFilter from './AppsTableHeaderFilter';
import { AppsTableInputsCell, AppsTableInputsHeader } from './AppsTableInputs';
import { AppsTableNameCell, AppsTableNameHeader } from './AppsTableName';
import { AppsTableOutputsCell, AppsTableOutputsHeader } from './AppsTableOutputs';
import { AppsTableSelectCell } from './AppsTableSelect';
import { AppsTableTagsCell, AppsTableTagsHeader } from './AppsTableTags';

const columnHelper = createColumnHelper<IBrainlifeLiteApp>();

function AppsTable({
    apps,
    numTotalItems,
    onSelectItem,
    stickyFooter = true,
    disabledIds,
    tableContainerProps = {},
}: {
    apps: IBrainlifeLiteApp[];
    numTotalItems: number;
    onSelectItem?: (row: IApp | undefined) => void;
    stickyFooter?: boolean;
    disabledIds?: Set<string>;
    tableContainerProps?: BoxProps;
}) {
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 20,
    });
    const [selectedItem, setSelectedItem] = useState<RowSelectionState>({});
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [grouping, setGrouping] = useState<GroupingState>([]);
    const [sorting, setSorting] = useState<SortingState>([]);

    const columns = useMemo(() => {
        const columns = [];

        if (onSelectItem) {
            columns.push(
                columnHelper.display({
                    id: 'select',
                    size: 5,
                    minSize: 5,
                    maxSize: 5,
                    cell: AppsTableSelectCell,
                    filterFn: (row) => {
                        if (!disabledIds) return true;
                        return !disabledIds.has(row.original._id || '');
                    },
                })
            );
        }

        columns.push(
            columnHelper.accessor('appType', {
                id: 'type',
                sortingFn: 'text',
                size: 12,
                minSize: 12,
                maxSize: 12,
                enableSorting: true,
                cell: AppsTableAppTypeCell,
                header: AppsTableAppTypeHeader,
                meta: {
                    filterVariant: 'select-type',
                },
            }),
            columnHelper.accessor('name', {
                id: 'name',
                size: 15,
                minSize: 15,
                maxSize: 15,
                cell: AppsTableNameCell,
                header: AppsTableNameHeader,
                enableGrouping: false,
                enableSorting: true,
                sortingFn: 'text',
                filterFn: 'includesString',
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
                size: 14,
                minSize: 14,
                maxSize: 14,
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
                size: 14,
                minSize: 14,
                maxSize: 14,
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
    }, [disabledIds, onSelectItem]);

    const data = useMemo(() => {
        return [...apps];
    }, [apps]);

    const table = useReactTable({
        data: data,
        columns: columns,
        onGroupingChange: setGrouping,
        onRowSelectionChange: setSelectedItem,
        onSortingChange: setSorting,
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
        enableMultiRowSelection: false,
        meta: {
            disabledDatasetIds: disabledIds,
        },
        enableSubRowSelection: true,
        state: {
            pagination: pagination,
            columnFilters: columnFilters,
            grouping: grouping,
            sorting: sorting,
            rowSelection: selectedItem,
        },
        initialState: {
            expanded: true,
        },
    });

    useEffect(() => {
        table.setGrouping(['type']);
        table.setSorting([{ id: 'type', desc: false }]);

        if (onSelectItem) table.getColumn('select')?.setFilterValue(true);
    }, [onSelectItem, table]);

    useEffect(() => {
        if (!onSelectItem) return;
        const row = table.getSelectedRowModel().flatRows[0];
        if (!row) {
            onSelectItem(undefined);
            return;
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { appType, ...app } = row.original;
        onSelectItem(app);
    }, [onSelectItem, selectedItem, table]);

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
            stickyFooter={stickyFooter}
            rowsPerPage={table.getState().pagination.pageSize}
            pageIndex={table.getState().pagination.pageIndex}
            totalPages={table.getPageCount()}
            hasDisabledItems={!!disabledIds}
            onToggleShowDisabledColumns={handleToggleShowDisabledColumns}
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
                                    <Td
                                        key={cell.id}
                                        bgColor={
                                            row.getIsGrouped()
                                                ? 'gray.100'
                                                : row.getIsSelected()
                                                  ? 'primary.100'
                                                  : 'gray.50'
                                        }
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

const MemoizedAppsTable = memo(AppsTable);
export default MemoizedAppsTable;
