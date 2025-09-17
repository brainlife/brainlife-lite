import { ICollectionDataset } from '@/models/Dataset.model';
import { Box, IconButton, TableBody, TableCell, TableRow, Typography } from '@mui/material';
import { flexRender, Table } from '@tanstack/react-table';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';

function CollectionDataTableBody({ table }: { table: Table<ICollectionDataset> }) {
    return (
        <TableBody>
            {table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                        <TableCell
                            key={cell.id}
                            sx={{
                                bgcolor: row.getIsGrouped() ? 'grey.100' : 'grey.50',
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
                                                sx={{ mx: '0.2rem' }}
                                            >
                                                <ChevronUpIcon size={16} />
                                            </IconButton>
                                        ) : (
                                            <IconButton
                                                onClick={row.getToggleExpandedHandler()}
                                                aria-label="expand"
                                                size="small"
                                                sx={{ mx: '0.2rem' }}
                                            >
                                                <ChevronDownIcon size={16} />
                                            </IconButton>
                                        )}
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        <Typography variant="body2" sx={{ ml: 2 }}>
                                            ({row.subRows.length})
                                        </Typography>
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

export default CollectionDataTableBody;
