import { TableCell, TableHead, TableRow } from '@mui/material';
import { flexRender } from '@tanstack/react-table';
import type { EmberTableInstance } from '../hooks/useEmberTableState';

const SIZED_COLUMNS = new Set(['select', 'Type', 'Size']);

function EmberTableHead({ table }: { table: EmberTableInstance }) {
    return (
        <TableHead>
            {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                        <TableCell
                            key={header.id}
                            align={header.column.id === 'Size' ? 'right' : 'left'}
                            sx={{
                                bgcolor: 'background.paper',
                                width: SIZED_COLUMNS.has(header.column.id) ? header.getSize() : undefined,
                                p: header.column.id === 'select' ? 0.5 : undefined,
                            }}
                        >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                        </TableCell>
                    ))}
                </TableRow>
            ))}
        </TableHead>
    );
}

export default EmberTableHead;
