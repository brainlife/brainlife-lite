import { TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { flexRender } from '@tanstack/react-table';
import type { BossDBTableHeaderContext, BossDBTableInstance } from '../hooks/useBossDBTableState';

export function BossDBTableHeader({ column }: BossDBTableHeaderContext) {
    return <Typography variant="body2">{column.id}</Typography>;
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
                                bgcolor: 'background.paper',
                                width: header.getSize() ?? undefined,
                            }}
                        >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                        </TableCell>
                    ))}
                </TableRow>
            ))}
        </TableHead>
    );
}

export default BossDBTableHead;
