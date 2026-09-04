import { Box, TableCell, TableHead, TableRow } from '@mui/material';
import { flexRender } from '@tanstack/react-table';
import { memo, type Ref } from 'react';
import type { DataTableInstance } from '../hooks/useDataTableState';

function DataTableHead({ table, headRef }: { table: DataTableInstance; headRef?: Ref<HTMLTableSectionElement> }) {
    return (
        <TableHead ref={headRef}>
            {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                        <TableCell key={header.id} sx={{ padding: '4px', bgcolor: 'background.paper' }}>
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

function dataTableHeadPropsAreEqual(
    prev: { table: DataTableInstance; headRef?: Ref<HTMLTableSectionElement> },
    next: { table: DataTableInstance; headRef?: Ref<HTMLTableSectionElement> }
) {
    return prev.table.options.columns === next.table.options.columns && prev.headRef === next.headRef;
}

const MemoizedDataTableHead = memo(DataTableHead, dataTableHeadPropsAreEqual);
export default MemoizedDataTableHead;
