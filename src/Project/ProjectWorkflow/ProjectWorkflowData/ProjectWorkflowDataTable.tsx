import {
    Badge,
    Box,
    Heading,
    IconButton,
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
    RowData,
    useReactTable,
} from '@tanstack/react-table';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { useEffect, useMemo, useState } from 'react';
import Datatype from '../../../components/Datatype';
import ExpandableText from '../../../components/ExpandableText';
import { IDataset } from '../../../models/Dataset.model';
import ProjectWorkflowDataTableFilterInput from './ProjectWorkflowDataTableFilterInput';
import ProjectWorkflowDataTablePagination from './ProjectWorkflowDataTablePagination';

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
}: {
    datasets: IDataset[];
    numTotalItems: number;
    sizeTotalItems: number;
}) {
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [grouping, setGrouping] = useState<GroupingState>([]);

    const columns = useMemo(() => {
        return [
            columnHelper.accessor('meta.subject', {
                id: 'subject',
                size: 130,
                cell: ({ getValue, row, column }) => {
                    const value = getValue<string>();
                    if (!value) return null;
                    if (row.getIsExpanded() && column.getIsGrouped() && row.depth === 1) {
                        return '';
                    } else {
                        return value;
                    }
                },
                header: ({ table, column }) => (
                    <Box display="flex" alignItems="center">
                        {column.getIsGrouped() ? (
                            <Box mr="2">
                                {table.getIsAllRowsExpanded() ? (
                                    <IconButton
                                        onClick={table.getToggleAllRowsExpandedHandler()}
                                        size="sm"
                                        aria-label="collapse"
                                        icon={<ChevronUpIcon size="28" />}
                                    />
                                ) : (
                                    <IconButton
                                        onClick={table.getToggleAllRowsExpandedHandler()}
                                        size="xs"
                                        aria-label="expand"
                                        icon={<ChevronDownIcon size="28" />}
                                    />
                                )}
                            </Box>
                        ) : null}
                        <Heading size="sm">Subject</Heading>
                    </Box>
                ),
            }),
            columnHelper.accessor('datatype.name', {
                id: 'datatype',
                size: 180,
                cell: (props) => {
                    const name = props.getValue<string>();

                    if (!name) {
                        return null;
                    }

                    const datatype = props.row.original?.datatype;
                    const datatypeTags = (datatype?.datatype_tags ?? []).map((datatypeTag) =>
                        typeof datatypeTag === 'object' ? datatypeTag.datatype_tag : datatypeTag
                    );

                    return (
                        <Box>
                            <Datatype
                                name={name}
                                supportsJupyterNotebook={datatype?.groupAnalysis || false}
                                datatypeTags={datatypeTags}
                            />
                        </Box>
                    );
                },
                header: ({ table, column }) => (
                    <Box display="flex" alignItems="center">
                        {column.getIsGrouped() ? (
                            <Box mr="2">
                                {table.getIsAllRowsExpanded() ? (
                                    <IconButton
                                        onClick={table.getToggleAllRowsExpandedHandler()}
                                        size="sm"
                                        aria-label="collapse"
                                        icon={<ChevronUpIcon size="28" />}
                                    />
                                ) : (
                                    <IconButton
                                        onClick={table.getToggleAllRowsExpandedHandler()}
                                        size="xs"
                                        aria-label="expand"
                                        icon={<ChevronDownIcon size="28" />}
                                    />
                                )}
                            </Box>
                        ) : null}
                        <Heading size="sm">Datatype</Heading>
                    </Box>
                ),
            }),
            columnHelper.accessor((val) => val.prov?.task?.name ?? '', {
                id: 'description',
                size: 260,
                enableGrouping: false,
                cell: (props) => {
                    const datatype = props.row.original?.datatype;
                    if (!props.getValue<string>()) {
                        return null;
                    }
                    const description = datatype?.desc;
                    const value = props.getValue();
                    return (
                        <Box>
                            <Text whiteSpace="wrap" fontSize="sm">
                                {value}
                            </Text>
                            <ExpandableText
                                textProps={{ fontSize: 'sm', color: 'muted', whiteSpace: 'break-spaces' }}
                                text={<Box fontSize="xs">{description}</Box>}
                                noOfLines={1}
                            />
                        </Box>
                    );
                },
                filterFn: 'includesString',
                header: () => 'Source',
            }),
            columnHelper.accessor('create_date', {
                id: 'date created',
                size: 120,
                cell: (props) => {
                    const value = props.getValue<string>();
                    if (!value) return '';
                    const date = new Date(value);
                    return date.toLocaleDateString();
                },
                enableColumnFilter: false,
                header: ({ table, column }) => (
                    <Box display="flex" alignItems="center">
                        {column.getIsGrouped() ? (
                            <Box mr="2">
                                {table.getIsAllRowsExpanded() ? (
                                    <IconButton
                                        onClick={table.getToggleAllRowsExpandedHandler()}
                                        size="sm"
                                        aria-label="collapse"
                                        icon={<ChevronUpIcon size="28" />}
                                    />
                                ) : (
                                    <IconButton
                                        onClick={table.getToggleAllRowsExpandedHandler()}
                                        size="xs"
                                        aria-label="expand"
                                        icon={<ChevronDownIcon size="28" />}
                                    />
                                )}
                            </Box>
                        ) : null}
                        <Heading size="sm">Date Created</Heading>
                    </Box>
                ),
            }),
            columnHelper.accessor('size', {
                id: 'size',
                size: 60,
                enableGrouping: false,
                cell: ({ getValue, row }) => {
                    const value = getValue<number>();
                    if (!value) return null;

                    if (row.getIsExpanded() && row.depth === 0) {
                        // is parent grouped row
                        return `Total: ${prettyBytes(value)}`;
                    } else {
                        return prettyBytes(value);
                    }
                },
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
                cell: (props) => {
                    const tags = props.getValue<string[]>() ?? [];
                    return (
                        <ExpandableText
                            text={
                                <Box whiteSpace="break-spaces">
                                    {tags.map((tag) => (
                                        <Badge key={tag} p="1" m="2px">
                                            {tag}
                                        </Badge>
                                    ))}
                                </Box>
                            }
                            noOfLines={3}
                        />
                    );
                },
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

    return (
        <ProjectWorkflowDataTablePagination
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
                                                            icon={<ChevronUpIcon />}
                                                        />
                                                    ) : (
                                                        <IconButton
                                                            onClick={row.getToggleExpandedHandler()}
                                                            aria-label="expand"
                                                            size="xs"
                                                            mr="2"
                                                            icon={<ChevronDownIcon />}
                                                        />
                                                    )}
                                                    <Text mr="2">({row.subRows.length})</Text>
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
