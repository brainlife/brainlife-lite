import { IBrainlifeLiteApp } from '@/models/App.model';
import { Box, TableCell, TableHead, TableRow } from '@mui/material';
import { flexRender, Table } from '@tanstack/react-table';

function AppsTableHead({ table }: { table: Table<IBrainlifeLiteApp> }) {
    return (
        <TableHead>
            {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                        <TableCell
                            key={header.id}
                            sx={{
                                bgcolor: 'background.paper',
                                zIndex: 10,
                                fontSize: 'md',
                                borderBottom: 1,
                                borderColor: 'divider',
                                width: header.getSize(),
                                minWidth: header.getSize(),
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

export default AppsTableHead;
