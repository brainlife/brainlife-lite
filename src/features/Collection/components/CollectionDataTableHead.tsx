import { ICollectionDataset } from '@/models/Dataset.model';
import { Box, TableCell, TableHead, TableRow } from '@mui/material';
import { flexRender, Table } from '@tanstack/react-table';

function CollectionDataTableHead({ table }: { table: Table<ICollectionDataset> }) {
    return (
        <TableHead>
            {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                        <TableCell
                            key={header.id}
                            sx={{
                                py: 1.25,
                                px: 2,
                                width: `${header.column.getSize()}%`,
                                bgcolor: 'grey.50',
                                fontWeight: 600,
                                fontSize: '0.8125rem',
                                color: 'text.secondary',
                                borderBottom: '2px solid',
                                borderColor: 'divider',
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

export default CollectionDataTableHead;
