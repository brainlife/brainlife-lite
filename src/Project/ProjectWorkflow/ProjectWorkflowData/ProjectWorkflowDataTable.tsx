import { Box, Table, TableContainer, Tbody, Td, Th, Thead, Tr, Text, Badge, IconButton } from '@chakra-ui/react';
import {
    createColumnHelper,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    PaginationState,
    useReactTable,
} from '@tanstack/react-table';
import { IDataset } from '../../../models/Dataset.model';
import { useMemo, useState } from 'react';
import Datatype from '../../../components/Datatype';
import ExpandableText from '../../../components/ExpandableText';
import prettyBytes from 'pretty-bytes';
import {
    ArrowLeft,
    ArrowLeftCircle,
    ArrowLeftToLine,
    ArrowRight,
    ArrowRightToLine,
    SkipBack,
    SkipForward,
    StepBack,
    StepForward,
} from 'lucide-react';
import ProjectWorkflowDataTablePagination from './ProjectWorkflowDataTablePagination';

const columnHelper = createColumnHelper<IDataset>();

function ProjectWorkflowDataTable({ datasets }: { datasets: IDataset[] }) {
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });

    const columns = useMemo(() => {
        return [
            columnHelper.accessor('meta.subject', {
                id: 'subject',
                cell: (props) => props.getValue(),
                header: () => 'Subject',
            }),
            columnHelper.accessor('datatype.name', {
                id: 'datatype',
                cell: (props) => {
                    const datatype = props.row.original?.datatype;
                    const name = props.getValue<string>();
                    const datatypeTags = (datatype?.datatype_tags || []).map((datatypeTag) =>
                        typeof datatypeTag === 'object' ? datatypeTag.datatype_tag : datatypeTag
                    );
                    return (
                        <Datatype
                            name={name || ''}
                            supportsJupyterNotebook={datatype?.groupAnalysis || false}
                            datatypeTags={datatypeTags}
                        />
                    );
                },
                header: () => 'Datatype',
            }),
            columnHelper.accessor('prov.task.name', {
                id: 'description',
                cell: (props) => {
                    const datatype = props.row.original?.datatype;
                    const description = datatype?.desc || '';
                    const value = props.getValue();
                    return (
                        <Box>
                            <Text>{value}</Text>
                            <ExpandableText
                                textProps={{ fontSize: 'sm', color: 'muted', whiteSpace: 'break-spaces' }}
                                text={<Box maxW="300px">{description}</Box>}
                                noOfLines={3}
                            />
                        </Box>
                    );
                },
                header: () => 'Source',
            }),
            columnHelper.accessor('create_date', {
                id: 'created',
                cell: (props) => {
                    const date = new Date(props.getValue<string>());
                    return date.toLocaleDateString();
                },
                header: () => 'Date created',
            }),
            columnHelper.accessor('size', {
                id: 'size',
                cell: (props) => {
                    return prettyBytes(props.getValue<number>() || 0);
                },
                header: () => 'Size',
            }),
            columnHelper.accessor('tags', {
                id: 'tags',
                cell: (props) => {
                    const tags = props.getValue<string[]>();
                    return (
                        <ExpandableText
                            text={
                                <Box maxW="200px" whiteSpace="break-spaces">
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

    const table = useReactTable({
        data: datasets,
        columns: columns,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        state: {
            pagination: pagination,
        },
    });

    return (
        <ProjectWorkflowDataTablePagination
            pageIndex={table.getState().pagination.pageIndex}
            totalPages={table.getPageCount()}
            onPaginate={(index) => {
                table.setPageIndex(index);
            }}
            onRowChange={() => {}}
        >
            <TableContainer>
                <Table>
                    <Thead>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <Tr key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <Th p="2" key={header.id}>
                                        {flexRender(header.column.columnDef.header, header.getContext())}
                                    </Th>
                                ))}
                            </Tr>
                        ))}
                    </Thead>
                    <Tbody>
                        {table.getRowModel().rows.map((row) => (
                            <Tr key={row.id}>
                                {row.getVisibleCells().map((cell) => (
                                    <Td p="2" key={cell.id}>
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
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
