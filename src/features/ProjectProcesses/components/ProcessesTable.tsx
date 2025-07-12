import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { ETaskStatus } from '@/models/Instance.model';
import { Table as MuiTable, Paper, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { flexRender, Table as TanstackTable } from '@tanstack/react-table';
import { useRef } from 'react';

function getColorForTaskStatus(taskStatus: ETaskStatus | 'collision' | undefined) {
    switch (taskStatus) {
        case ETaskStatus.FINISHED:
            return '#edf7ed';
        case ETaskStatus.RUNNING:
            return '#e5f6fd';
        case ETaskStatus.FAILED:
            return '#fdeded';
        case 'collision':
            return '#faf8ec';
        default:
            'primary';
    }
}

function ProcessesTable({
    selectedRow,
    onSelectRow,
    table,
}: {
    selectedRow: string | null;
    table: TanstackTable<IFlowchartTask>;
    onSelectRow: (selectedRowId: string | null) => void;
}) {
    const tableContainerRef = useRef<HTMLDivElement>(null);
    const offsetTop = tableContainerRef.current?.offsetTop || 0;

    console.log({ offsetTop });

    return (
        <TableContainer
            ref={tableContainerRef}
            sx={{
                overflow: 'auto',
                height: `calc(100vh - ${offsetTop}px)`,
                scrollbarColor: 'grey white',
            }}
            component={Paper}
        >
            <MuiTable size="small">
                <TableHead>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => (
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
                            ))}
                        </TableRow>
                    ))}
                </TableHead>
                <TableBody>
                    {table.getRowModel().rows.map((row) => {
                        return (
                            <TableRow
                                key={row.id}
                                onClick={() => {
                                    if (selectedRow === row.id) {
                                        onSelectRow(null);
                                    } else {
                                        onSelectRow(row.id);
                                    }
                                }}
                                sx={{
                                    color: selectedRow === row.id ? 'white' : 'primary.main',
                                    bgcolor:
                                        selectedRow === row.id
                                            ? 'secondary.dark'
                                            : getColorForTaskStatus(row.original.status),
                                    ':hover': {
                                        bgcolor:
                                            selectedRow === row.id
                                                ? 'secondary.dark !important'
                                                : 'lightgray !important',
                                        cursor: 'pointer',
                                    },
                                }}
                            >
                                {row.getVisibleCells().map((cell) => {
                                    return (
                                        <TableCell
                                            key={cell.id}
                                            sx={{
                                                padding: '4px 8px',
                                                position: cell.column.id === 'select' ? 'sticky' : 'initial',
                                                left: cell.column.id === 'select' ? 0 : undefined,
                                                bgcolor:
                                                    cell.column.id === 'select'
                                                        ? getColorForTaskStatus(row.original.status)
                                                        : 'inherit',
                                            }}
                                        >
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        );
                    })}
                </TableBody>
            </MuiTable>
        </TableContainer>
    );
}

export default ProcessesTable;
