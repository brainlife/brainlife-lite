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
                        backgroundColor: row.getIsSelected() ? 'grey.300' : 'grey.50',
                        '&:hover': {
                            filter: 'brightness(0.9)',
                        },
                    }}
                >
                    {row.getVisibleCells().map((cell) => (
                        <TableCell
                            key={cell.id}
                            sx={{
                                bgcolor: row.getIsGrouped() ? 'grey.100' : 'inherit',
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
                    ))}
                </TableRow>
            ))}
        </TableBody>
    );
}

export default AppsTableBody;
