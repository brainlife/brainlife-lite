import { Paper, Table as MuiTable, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { flexRender, Table as TanstackTable } from '@tanstack/react-table';
import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';
import { isProcessesTableColumnVisible, ProcessesTableRow } from '../processesTable.types';
import ProcessesTableBody from './ProcessesTableBody';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

function ProcessesTable({ table }: { table: TanstackTable<ProcessesTableRow> }) {
    const { processesSidePanelInstance } = useProjectProcessingNavigation();
    const isSidePanelOpen = !!processesSidePanelInstance;

    return (
        <TableContainer
            component={Paper}
            elevation={0}
            sx={{
                ...sleekScrollbarSx,
                width: '100%',
                borderRadius: 1,
                px: 2,
                maxHeight: 'calc(100vh - 330px)',
                overflow: 'auto',
            }}
        >
            <MuiTable size="small" stickyHeader>
                <TableHead>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => {
                                if (!isProcessesTableColumnVisible(header.column.id, { isSidePanelOpen })) {
                                    return null;
                                }

                                return (
                                    <TableCell
                                        key={header.id}
                                        sx={{
                                            padding: '4px',
                                            bgcolor: 'background.paper',
                                            zIndex: header.column.id === 'select' ? 11 : 10,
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
