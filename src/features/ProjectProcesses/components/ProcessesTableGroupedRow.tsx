import { getPastelColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ITask } from '@/models/Instance.model';
import { TableCell, TableRow } from '@mui/material';
import { flexRender, Row, Table } from '@tanstack/react-table';

interface ProcessesTableGroupedRowProps {
    row: Row<ITask>;
    table: Table<ITask>;
    onSelectRow: (args: { type: 'pipeline'; id: string } | null) => void;
    selectedRow: { type: 'pipeline' | 'playground'; id: string } | null;
}

/**
 * This component should only have five columns: the select column, subject/session, the combined columns, the start date, and last updated columns
 */
function ProcessesTableGroupedRow({ row, table, onSelectRow, selectedRow }: ProcessesTableGroupedRowProps) {
    const isGroupRow = row.getIsGrouped();

    // if (!isGroupRow) {
    //     return null;
    // }

    const groupValue = row.getValue('Subject / Session') as string;
    const subRows = row.subRows;
    const allTasks = subRows.map((subRow) => subRow.original);

    // Calculate colspan for the combined columns
    const totalColumns = table.getAllColumns().length;
    const visibleColumns = table.getVisibleLeafColumns().length;
    const colspan = visibleColumns - 2; // Subtract select and subject/session columns

    return (
        <TableRow
            onClick={() => {
                if (selectedRow?.id === row.id) {
                    onSelectRow(null);
                } else {
                    onSelectRow({ type: 'pipeline', id: row.id });
                }
            }}
            sx={{
                color: 'primary.main',
                bgcolor: getPastelColorForTaskStatus(row.original.status),
                filter: selectedRow?.id === row.id ? 'brightness(0.8)' : 'brightness(1)',
                ':hover': {
                    filter: 'brightness(0.8)',
                    cursor: 'pointer',
                },
            }}
        >
            {row.getVisibleCells().map((cell) => {
                if (['App', 'Resource'].includes(cell.column.id)) {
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

    // return (
    //     <TableRow
    //         onClick={() => {
    //             if (selectedRow?.id === row.id) {
    //                 onSelectRow(null);
    //             } else {
    //                 onSelectRow({ type: 'pipeline', id: row.id });
    //             }
    //         }}
    //         sx={{
    //             color: 'primary.main',
    //             bgcolor: 'grey.50',
    //             ':hover': {
    //                 filter: 'brightness(0.95)',
    //                 cursor: 'pointer',
    //             },
    //         }}
    //     >
    //         {/* Select column */}
    //         <TableCell
    //             sx={{
    //                 padding: '8px',
    //                 position: 'sticky',
    //                 left: 0,
    //                 bgcolor: 'grey.50',
    //             }}
    //         >
    //             {/* Group rows don't have selection */}
    //         </TableCell>

    //         {/* Subject / Session column */}
    //         <TableCell
    //             sx={{
    //                 padding: '8px',
    //                 fontWeight: 'bold',
    //             }}
    //         >
    //             <Typography variant="body2" sx={{ fontWeight: 600 }}>
    //                 {groupValue}
    //             </Typography>
    //         </TableCell>

    //         {/* Combined columns with task chips */}
    //         <TableCell
    //             colSpan={colspan}
    //             sx={{
    //                 padding: '8px',
    //             }}
    //         >
    //             <ProcessesTableGroupedTasks tasks={allTasks} />
    //         </TableCell>
    //     </TableRow>
    // );
}

export default ProcessesTableGroupedRow;
