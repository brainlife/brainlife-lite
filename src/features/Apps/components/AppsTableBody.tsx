import { IBrainlifeLiteApp } from '@/models/App.model';
import { Box, IconButton, TableBody, TableCell, TableRow, Typography } from '@mui/material';
import { flexRender, Table } from '@tanstack/react-table';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';

function AppsTableBody({ table }: { table: Table<IBrainlifeLiteApp> }) {
    return (
        <TableBody>
            {table.getRowModel().rows.map((row) => (
                <TableRow
                    key={row.id}
                    sx={{
                        '&:hover': {
                            backgroundColor: row.getIsSelected() ? 'primary.200' : 'grey.100',
                        },
                    }}
                >
                    {row.getVisibleCells().map((cell, index) => {
                        if (row.getIsGrouped() && index > 0) {
                            return null;
                        }

                        return (
                            <TableCell
                                key={cell.id}
                                colSpan={cell.getIsGrouped() ? 6 : 1}
                                sx={{
                                    width: cell.column.getSize(),
                                    minWidth: cell.column.getSize(),
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    {cell.getIsGrouped() ? (
                                        <>
                                            {row.getIsExpanded() ? (
                                                <IconButton
                                                    onClick={row.getToggleExpandedHandler()}
                                                    aria-label="collapse"
                                                    size="small"
                                                    sx={{ mr: 2 }}
                                                >
                                                    <ChevronUpIcon />
                                                </IconButton>
                                            ) : (
                                                <IconButton
                                                    onClick={row.getToggleExpandedHandler()}
                                                    aria-label="expand"
                                                    size="small"
                                                    sx={{ mr: 2 }}
                                                >
                                                    <ChevronDownIcon />
                                                </IconButton>
                                            )}
                                            <Typography variant="body2" sx={{ width: '40px' }}>
                                                ({row.subRows.length})
                                            </Typography>
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </>
                                    ) : (
                                        flexRender(cell.column.columnDef.cell, cell.getContext())
                                    )}
                                </Box>
                            </TableCell>
                        );
                    })}
                </TableRow>
            ))}
        </TableBody>
    );
}

export default AppsTableBody;
