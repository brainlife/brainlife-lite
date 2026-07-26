import { Box, TableCell, TableHead, TableRow } from '@mui/material';
import { flexRender } from '@tanstack/react-table';
import type { DataTableInstance } from '../hooks/useDataTableState';

function DataTableHead({ table }: { table: DataTableInstance }) {
    return (
        <TableHead>
            {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                        <TableCell
                            key={header.id}
                            sx={{
                                width: `${header.column.getSize()}%`,
                                padding: '4px',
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

export default DataTableHead;
