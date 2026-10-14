import { Box, TableCell, TableHead, TableRow } from '@mui/material';
import { flexRender } from '@tanstack/react-table';
import type { EmberTableInstance } from '../hooks/useEmberTableState';

const SIZED_COLUMNS = new Set(['select']);

function EmberTableHead({ table }: { table: EmberTableInstance }) {
    return (
        <TableHead>
            {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                        <TableCell
                            key={header.id}
                            sx={{
                                padding: '4px',
                                bgcolor: 'background.paper',
                                width: SIZED_COLUMNS.has(header.column.id) ? header.getSize() : undefined,
                            }}
                        >
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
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
