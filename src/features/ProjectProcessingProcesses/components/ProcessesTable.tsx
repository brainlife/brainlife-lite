import { Paper, Table as MuiTable, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { flexRender, Table as TanstackTable } from '@tanstack/react-table';
import useProcessesSidePanelState from '../hooks/useProcessesSidePanelState';
import { isProcessesTableColumnVisible, ProcessesTableRow } from '../processesTable.types';
import ProcessesTableBody from './ProcessesTableBody';

function ProcessesTable({ table }: { table: TanstackTable<ProcessesTableRow> }) {
    const { selectedItem } = useProcessesSidePanelState();
    const isGrouped = table.getState().grouping.length > 0;
    const isSidePanelOpen = Boolean(selectedItem);

    return (
        <TableContainer
            component={Paper}
            elevation={0}
            sx={{ scrollbarColor: 'grey white', overflowX: 'auto', width: '100%' }}
        >
            <MuiTable size="small">
                <TableHead>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => {
                                if (
                                    !isProcessesTableColumnVisible(header.column.id, {
                                        isGrouped,
                                        isSidePanelOpen,
                                    })
                                ) {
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
            </MuiTable>
        </TableContainer>
    );
}

export default ProcessesTable;
