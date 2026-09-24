import { Box, TableCell, TableHead, TableRow } from '@mui/material';
import { flexRender } from '@tanstack/react-table';
import type { EmberTableInstance } from '../hooks/useEmberTableState';

const SIZED_COLUMNS = new Set(['select', 'Size']);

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
                                padding: '4px',
                                bgcolor: 'background.paper',
                                width: SIZED_COLUMNS.has(header.column.id) ? header.getSize() : undefined,
                            }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: header.column.id === 'Size' ? 'flex-end' : undefined,
                                }}
                            >
                                {flexRender(header.column.columnDef.header, header.getContext())}
                            </Box>
                        </TableCell>
                    ))}
                </TableRow>
            ))}
        </TableHead>
    );
}

export default EmberTableHead;
