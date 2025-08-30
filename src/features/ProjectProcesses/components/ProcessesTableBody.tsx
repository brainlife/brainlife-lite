import { ITask } from '@/models/Instance.model';
import { Skeleton, TableBody, TableCell, TableRow } from '@mui/material';
import { Table as TanstackTable } from '@tanstack/react-table';
import { TSelectionType } from '../ProjectProcesses';
import ProcessesTableGroupedRow from './ProcessesTableGroupedRow';
import ProcessesTableBodyRow from './ProcessesTableBodyRow';

interface ProcessesTableBodyProps {
    table: TanstackTable<ITask>;
    isLoading: boolean;
    onSelectRow: (args: TSelectionType) => void;
    selectedRow: TSelectionType;
}

function ProcessesTableBody({ table, isLoading, onSelectRow, selectedRow }: ProcessesTableBodyProps) {
    if (isLoading) {
        return (
            <TableBody>
                <TableRow>
                    <TableCell colSpan={table.getAllColumns().length}>
                        <Skeleton width="100%" height="30px" sx={{ transform: 'none', transformOrigin: '0 0' }} />
                    </TableCell>
                </TableRow>
                <TableRow>
                    <TableCell colSpan={table.getAllColumns().length}>
                        <Skeleton width="100%" height="30px" sx={{ transform: 'none', transformOrigin: '0 0' }} />
                    </TableCell>
                </TableRow>
                <TableRow>
                    <TableCell colSpan={table.getAllColumns().length}>
                        <Skeleton width="100%" height="30px" sx={{ transform: 'none', transformOrigin: '0 0' }} />
                    </TableCell>
                </TableRow>
                <TableRow>
                    <TableCell colSpan={table.getAllColumns().length}>
                        <Skeleton width="100%" height="30px" sx={{ transform: 'none', transformOrigin: '0 0' }} />
                    </TableCell>
                </TableRow>
            </TableBody>
        );
    }

    return (
        <TableBody>
            {table.getRowModel().rows.map((row) => (
                <ProcessesTableBodyRow
                    key={row.id}
                    row={row}
                    table={table}
                    onSelectRow={onSelectRow}
                    selectedRow={selectedRow}
                />
            ))}
        </TableBody>
    );
}

export default ProcessesTableBody;
