import { ICollection } from '@/models/Collection.model';
import { Box, TableCell, TableHead, TableRow } from '@mui/material';
import { flexRender, Table } from '@tanstack/react-table';

function CollectionsTableHead({ table }: { table: Table<ICollection> }) {
    return (
        <TableHead sx={{ position: 'sticky', top: 0, zIndex: 1000 }}>
            {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                        <TableCell key={header.id} sx={{ width: `${header.column.getSize()}%` }}>
                            <Box>{flexRender(header.column.columnDef.header, header.getContext())}</Box>
                        </TableCell>
                    ))}
                </TableRow>
            ))}
        </TableHead>
    );
}

export default CollectionsTableHead;
