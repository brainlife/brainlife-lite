import { ITask } from '@/models/Instance.model';
import { Table as MuiTable, Paper, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { flexRender, Table as TanstackTable } from '@tanstack/react-table';
import { forwardRef } from 'react';
import ProcessesTableFooter from './ProcessesTableFooter';
import ProcessesTableBody from './ProcessesTableBody';

const Ref = forwardRef<HTMLDivElement | null, { table: TanstackTable<ITask> }>(function ProcessesTable({ table }, ref) {
    return (
        <TableContainer
            sx={{ overflow: 'auto', scrollbarColor: 'grey white' }}
            ref={ref}
            component={Paper}
            elevation={0}
        >
            <MuiTable size="small">
                <TableHead>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => {
                                // When grouped, hide some columns and combine others
                                const isGrouped = table.getState().grouping.length > 0;

                                if (isGrouped && ['App', 'Resource'].includes(header.column.id)) {
                                    return null;
                                }

                                return (
                                    <TableCell
                                        key={header.id}
                                        sx={{
                                            padding: '4px 8px',
                                            position: 'sticky',
                                            bgcolor: 'white',
                                            zIndex: header.column.id === 'select' ? 11 : 10,
                                            top: 0,
                                            left: header.column.id === 'select' ? 0 : undefined,
                                        }}
                                    >
                                        {flexRender(header.column.columnDef.header, header.getContext())}
                                    </TableCell>
                                );
                            })}
                        </TableRow>
                    ))}
                </TableHead>

                <ProcessesTableBody table={table} />
                <ProcessesTableFooter />
            </MuiTable>
        </TableContainer>
    );
});

export default Ref;
