import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import { TableCell, TableRow } from '@mui/material';
import { flexRender, Row, Table } from '@tanstack/react-table';
import { isProcessesTableColumnVisible, ProcessesTableRow } from '../processesTable.types';

interface ProcessesTableRowProps {
    row: Row<ProcessesTableRow>;
    table: Table<ProcessesTableRow>;
}

function ProcessesTableBodyRow({ row }: ProcessesTableRowProps) {
    const { processesSidePanelInstance, toggleProcessesSidePanel } = useProjectProcessingNavigation();
    const isSidePanelOpen = !!processesSidePanelInstance;
    const instanceId = row.original.instance._id ?? '';
    const isSelected = processesSidePanelInstance === instanceId;

    return (
        <TableRow
            onClick={() => {
                if (!instanceId) return;
                toggleProcessesSidePanel(instanceId);
            }}
            sx={{
                bgcolor: isSelected ? 'action.selected' : 'transparent',
                ':hover': {
                    bgcolor: 'action.hover',
                    cursor: 'pointer',
                },
            }}
        >
            {row.getVisibleCells().map((cell) => {
                if (!isProcessesTableColumnVisible(cell.column.id, { isSidePanelOpen })) {
                    return null;
                }

                return (
                    <TableCell
                        key={cell.id}
                        onClick={(e) => {
                            if (cell.column.id === 'select') {
                                e.stopPropagation();
                            }
                        }}
                        sx={{
                            padding: '4px 8px',
                            position: cell.column.id === 'select' ? 'sticky' : 'initial',
                            left: cell.column.id === 'select' ? 0 : undefined,
                            bgcolor: cell.column.id === 'select' ? 'inherit' : undefined,
                        }}
                    >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                );
            })}
        </TableRow>
    );
}

export default ProcessesTableBodyRow;
