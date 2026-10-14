import { Box, TableCell, TableHead, TableRow } from '@mui/material';
import { flexRender } from '@tanstack/react-table';
import type { DANDITableInstance } from '../hooks/useDANDITableState';

function DANDITableHead({ table }: { table: DANDITableInstance }) {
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
                                width: header.column.id === 'select' ? header.getSize() : undefined,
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

export default DANDITableHead;
