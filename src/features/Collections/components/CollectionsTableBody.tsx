import { ICollection } from '@/domains/collection/Collection.model';
import { TableBody, TableCell, TableRow } from '@mui/material';
import { flexRender, Table } from '@tanstack/react-table';
import { useNavigate } from 'react-router-dom';

function CollectionsTableBody({ table }: { table: Table<ICollection> }) {
    const navigate = useNavigate();

    return (
        <TableBody>
            {table.getRowModel().rows.map((row) => (
                <TableRow
                    key={row.id}
                    hover
                    sx={{
                        cursor: 'pointer',
                        '&:hover': {
                            bgcolor: 'grey.100',
                        },
                    }}
                    onClick={() => {
                        navigate(`/public-datasets/library/${row.original._id}`);
                    }}
                >
                    {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                    ))}
                </TableRow>
            ))}
        </TableBody>
    );
}

export default CollectionsTableBody;
