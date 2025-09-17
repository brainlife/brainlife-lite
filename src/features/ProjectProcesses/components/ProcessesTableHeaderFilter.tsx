import TableHeaderFilter from '@/components/Table/TableHeaderFilter';
import TableHeaderFilterDate from '@/components/Table/TableHeaderFilterDate';
import { ITask } from '@/models/Instance.model';
import { Box } from '@mui/material';
import { Column, Table } from '@tanstack/react-table';
import ProcessesTableHeaderFilterAutocomplete from './ProcessesTableHeaderFilterAutocomplete';
import ProcessesTableHeaderFilterStatus from './ProcessesTableHeaderFilterStatus';

function ProcessesTableHeaderFilter({ table, column }: { table: Table<ITask>; column: Column<ITask, unknown> }) {
    return (
        <Box>
            <TableHeaderFilter column={column}>
                {column.id === 'App' || column.id === 'Resource' || column.id === 'Subject / Session' ? (
                    <ProcessesTableHeaderFilterAutocomplete column={column} />
                ) : column.id === 'Start Date' || column.id === 'Last Updated' ? (
                    <TableHeaderFilterDate column={column} />
                ) : column.id === 'Status' ? (
                    <ProcessesTableHeaderFilterStatus table={table} column={column} />
                ) : null}
            </TableHeaderFilter>
        </Box>
    );
}

export default ProcessesTableHeaderFilter;
