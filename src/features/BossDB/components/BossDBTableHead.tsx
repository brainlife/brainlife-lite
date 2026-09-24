import { Box, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { flexRender } from '@tanstack/react-table';
import type { BossDBTableHeaderContext, BossDBTableInstance } from '../hooks/useBossDBTableState';

export function BossDBTableHeader({ column }: BossDBTableHeaderContext) {
    return (
        <Box sx={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2">{column.id}</Typography>
        </Box>
    );
}

function BossDBTableHead({ table }: { table: BossDBTableInstance }) {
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

export default BossDBTableHead;
