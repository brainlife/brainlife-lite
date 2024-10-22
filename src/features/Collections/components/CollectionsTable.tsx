import { IDataType } from '@/models/App.model';
import { ICollection } from '@/models/Collection.model';
import { Box, BoxProps, Table, TableContainer, Tbody, Td, Th, Thead, Tr } from '@chakra-ui/react';
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useMemo } from 'react';
import { CollectionsTableAuthorsCell, CollectionsTableAuthorsHeader } from './CollectionsTableAuthor';
import { CollectionsTableDatatypesCell, CollectionsTableDatatypesHeader } from './CollectionsTableDatatypes';
import { CollectionsTableKeyCell, CollectionsTableKeyHeader } from './CollectionsTableKey';
import { CollectionsTableNameCell, CollectionsTableNameHeader } from './CollectionsTableName';
import { CollectionsTableStatsCell, CollectionsTableStatsHeader } from './CollectionsTableStats';

const columnHelper = createColumnHelper<ICollection>();

function CollectionsTable({
    collections,
    datatypesMap,
    numTotalItems,
    tableContainerProps,
}: {
    collections: ICollection[];
    datatypesMap: Map<string, IDataType>;
    numTotalItems: number;
    tableContainerProps?: BoxProps;
}) {
    const columns = useMemo(() => {
        return [
            columnHelper.accessor(({ dataset_description }) => dataset_description?.Name, {
                id: 'name',
                cell: CollectionsTableNameCell,
                header: CollectionsTableNameHeader,
            }),
            columnHelper.accessor(({ dataset_description }) => dataset_description?.Authors, {
                id: 'authors',
                cell: CollectionsTableAuthorsCell,
                header: CollectionsTableAuthorsHeader,
            }),
            columnHelper.accessor('stats.datatypes', {
                id: 'datatypes',
                cell: CollectionsTableDatatypesCell,
                header: CollectionsTableDatatypesHeader,
            }),
            columnHelper.accessor('path', {
                id: 'key',
                cell: CollectionsTableKeyCell,
                header: CollectionsTableKeyHeader,
            }),
            columnHelper.display({
                id: 'display',
                cell: CollectionsTableStatsCell,
                header: CollectionsTableStatsHeader,
            }),
        ];
    }, []);

    const data = useMemo(() => {
        return [...collections];
    }, [collections]);

    const table = useReactTable({
        data: data,
        columns: columns,
        getCoreRowModel: getCoreRowModel(),
        meta: {
            datatypesMap: datatypesMap,
        },
    });

    return (
        // <TablePagination >
        <TableContainer bgColor="gray.50" width="100%" borderRadius="md" overflowX="auto" overflowY="initial">
            <Table size="sm" overflowY="initial" style={{ tableLayout: 'fixed', minWidth: '900px' }}>
                <Thead>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <Tr key={headerGroup.id}>
                            {headerGroup.headers.map((header) => (
                                <Th fontSize="md" key={header.id} py="0">
                                    <Box py="2" display="flex" flexDirection="column">
                                        {flexRender(header.column.columnDef.header, header.getContext())}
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
                                <Td key={cell.id} py="0">
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </Td>
                            ))}
                        </Tr>
                    ))}
                </Tbody>
            </Table>
        </TableContainer>
        // </TablePagination>
    );
}

export default CollectionsTable;
