import { ITask } from '@/models/Instance.model';
import { TableBody } from '@mui/material';
import { Table as TanstackTable } from '@tanstack/react-table';
import ProcessesTableBodyRow from './ProcessesTableBodyRow';

interface ProcessesTableBodyProps {
    table: TanstackTable<ITask>;
}

function ProcessesTableBody({ table }: ProcessesTableBodyProps) {
    return (
        <TableBody>
            {table.getRowModel().rows.map((row) => (
                <ProcessesTableBodyRow key={row.id} row={row} table={table} />
            ))}
        </TableBody>
    );
}

export default ProcessesTableBody;
