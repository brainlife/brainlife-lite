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
                        backgroundColor: row.getIsSelected()
                            ? 'secondary.light'
                            : row.getCanSelect()
                              ? 'white'
                              : 'grey.100',
                        '&:hover': {
                            filter: row.getIsGrouped()
                                ? 'default'
                                : row.getCanSelect()
                                  ? 'brightness(0.9)'
                                  : 'brightness(1)',
                            cursor: row.getIsGrouped() ? 'default' : row.getCanSelect() ? 'pointer' : 'not-allowed',
                        },
                        '&:active': {
                            backgroundColor: row.getCanSelect() ? 'secondary.main' : '',
                        },
                    }}
                    onClick={row.getToggleSelectedHandler()}
                >
                    {row.getVisibleCells().map((cell) => (
                        <TableCell
                            key={cell.id}
                            sx={{
                                bgcolor: row.getIsGrouped() ? 'grey.300' : 'inherit',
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
