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
                                py: 0,
                                width: `${header.column.getSize()}%`,
                                fontSize: 'md',
                            }}
                        >
                            <Box sx={{ py: 2, display: 'flex', flexDirection: 'column' }}>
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
