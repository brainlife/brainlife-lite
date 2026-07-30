import { getPastelColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { TableCell, TableRow } from '@mui/material';
import { flexRender, Row, Table } from '@tanstack/react-table';
import { useNavigate, useParams } from 'react-router-dom';
import useProcessesSidePanelState from '../hooks/useProcessesSidePanelState';

interface ProcessesTableRowProps {
    row: Row<ITask>;
    table: Table<ITask>;
}

function ProcessesTableBodyRow({ row }: ProcessesTableRowProps) {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { selectedItem, open, close } = useProcessesSidePanelState();
    return (
        <TableRow
            onClick={() => {
                if (row.original.status === ETaskStatus.AMBIGUOUS) {
                    const ruleId = row.original.config?._rule?.id;
                    if (ruleId && projectId) {
                        navigate(`/projects/${projectId}/processing/summary?resolveRuleId=${ruleId}`);
                    }
                    return;
                }
                if (selectedItem?.id === row.id) {
                    close();
                } else {
                    open({
                        type: 'pipeline',
                        id: row.original._id ?? '',
                    });
                }
            }}
            sx={{
                color: 'primary.main',
                bgcolor: getPastelColorForTaskStatus(row.original.status),
                filter: selectedItem?.id === row.id ? 'brightness(0.8)' : 'brightness(1)',
                ':hover': {
                    filter: 'brightness(0.8)',
                    cursor: 'pointer',
                },
            }}
        >
            {row.getVisibleCells().map((cell) => {
                if (cell.row.getIsGrouped() && ['App', 'Resource'].includes(cell.column.id)) {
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
                            bgcolor:
                                cell.column.id === 'select'
                                    ? getPastelColorForTaskStatus(row.original.status)
                                    : 'inherit',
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
