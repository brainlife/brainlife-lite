import { TableBody } from '@mui/material';
import { Table as TanstackTable } from '@tanstack/react-table';
import { ProcessesTableRow } from '../processesTable.types';
import ProcessesTableBodyRow from './ProcessesTableBodyRow';

interface ProcessesTableBodyProps {
    table: TanstackTable<ProcessesTableRow>;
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
