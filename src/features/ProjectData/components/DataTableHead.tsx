import { IDataset } from '@/models/Dataset.model';
import { Box, TableCell, TableHead, TableRow } from '@mui/material';
import { flexRender, Table } from '@tanstack/react-table';

function DataTableHead({ table }: { table: Table<IDataset> }) {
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
