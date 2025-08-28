import { getPastelColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ITask } from '@/models/Instance.model';
import {
    Table as MuiTable,
    Paper,
    Skeleton,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from '@mui/material';
import { flexRender, Table as TanstackTable } from '@tanstack/react-table';
import { forwardRef } from 'react';
import ProcessesTableFooter from './ProcessesTableFooter';

const Ref = forwardRef<
    HTMLDivElement | null,
    {
        selectedRow: string | null;
        table: TanstackTable<ITask>;
        isLoading: boolean;
        onSelectRow: (selectedRowId: string | null) => void;
    }
>(function ProcessesTable({ selectedRow, onSelectRow, isLoading, table }, ref) {
    // if (isLoading) {
    //     return (
    //         <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
    //             <Skeleton
    //                 width="100%"
    //                 height="40px"
    //                 sx={{ transform: 'none', transformOrigin: '0 0', marginBottom: '4px' }}
    //             />
    //             <Skeleton
    //                 width="100%"
    //                 height="40px"
    //                 sx={{ transform: 'none', transformOrigin: '0 0', marginBottom: '4px' }}
    //             />
    //             <Skeleton
    //                 width="100%"
    //                 height="40px"
    //                 sx={{ transform: 'none', transformOrigin: '0 0', marginBottom: '4px' }}
    //             />
    //             <Skeleton
    //                 width="100%"
    //                 height="40px"
    //                 sx={{ transform: 'none', transformOrigin: '0 0', marginBottom: '4px' }}
    //             />
    //         </Box>
    //     );
    // }

    return (
        <TableContainer
            sx={{
                overflow: 'auto',
                scrollbarColor: 'grey white',
            }}
            ref={ref}
            component={Paper}
            elevation={0}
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

                {isLoading ? (
                    <TableBody>
                        <TableRow>
                            <TableCell colSpan={table.getAllColumns().length}>
                                <Skeleton
                                    width="100%"
                                    height="30px"
                                    sx={{ transform: 'none', transformOrigin: '0 0' }}
                                />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={table.getAllColumns().length}>
                                <Skeleton
                                    width="100%"
                                    height="30px"
                                    sx={{ transform: 'none', transformOrigin: '0 0' }}
                                />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={table.getAllColumns().length}>
                                <Skeleton
                                    width="100%"
                                    height="30px"
                                    sx={{ transform: 'none', transformOrigin: '0 0' }}
                                />
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell colSpan={table.getAllColumns().length}>
                                <Skeleton
                                    width="100%"
                                    height="30px"
                                    sx={{ transform: 'none', transformOrigin: '0 0' }}
                                />
                            </TableCell>
                        </TableRow>
                    </TableBody>
                ) : (
                    <>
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
                                            color: 'primary.main',
                                            bgcolor: getPastelColorForTaskStatus(row.original.status),
                                            filter: selectedRow === row.id ? 'brightness(0.8)' : 'brightness(1)',
                                            ':hover': {
                                                filter: 'brightness(0.8)',
                                                cursor: 'pointer',
                                            },
                                        }}
                                    >
                                        {row.getVisibleCells().map((cell) => {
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
                            })}
                        </TableBody>
                        <ProcessesTableFooter />
                    </>
                )}
            </MuiTable>
        </TableContainer>
    );
});

export default Ref;
