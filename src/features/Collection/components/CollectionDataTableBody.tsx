import { ICollectionDataset } from '@/models/Dataset.model';
import { Box, Chip, IconButton, TableBody, TableCell, TableRow } from '@mui/material';
import { flexRender, Table } from '@tanstack/react-table';
import { ChevronDown, ChevronRight } from 'lucide-react';

function CollectionDataTableBody({ table }: { table: Table<ICollectionDataset> }) {
    return (
        <TableBody>
            {table.getRowModel().rows.map((row) => {
                const isGrouped = row.getIsGrouped();
                return (
                    <TableRow
                        key={row.id}
                        sx={{
                            bgcolor: isGrouped ? 'action.hover' : 'background.paper',
                            '&:hover': {
                                bgcolor: isGrouped ? 'action.selected' : 'grey.50',
                            },
                            transition: 'background-color 0.15s ease',
                        }}
                    >
                        {row.getVisibleCells().map((cell) => (
                            <TableCell
                                key={cell.id}
                                sx={{
                                    py: 1.25,
                                    px: 2,
                                    borderColor: 'divider',
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    {cell.getIsGrouped() ? (
                                        <>
                                            <IconButton
                                                onClick={row.getToggleExpandedHandler()}
                                                aria-label={row.getIsExpanded() ? 'collapse' : 'expand'}
                                                size="small"
                                                sx={{
                                                    mr: 1,
                                                    p: 0.5,
                                                    color: 'primary.main',
                                                    bgcolor: 'action.hover',
                                                    '&:hover': { bgcolor: 'action.selected' },
                                                }}
                                            >
                                                {row.getIsExpanded() ? (
                                                    <ChevronDown size={18} />
                                                ) : (
                                                    <ChevronRight size={18} />
                                                )}
                                            </IconButton>
                                            <Box sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.875rem' }}>
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </Box>
                                            <Chip
                                                size="small"
                                                label={`${row.subRows.length}`}
                                                sx={{
                                                    ml: 1.5,
                                                    height: 20,
                                                    fontSize: '0.75rem',
                                                    fontWeight: 600,
                                                    bgcolor: 'primary.50',
                                                    color: 'primary.main',
                                                    borderColor: 'primary.200',
                                                    '& .MuiChip-label': { px: 0.75 },
                                                }}
                                                variant="outlined"
                                            />
                                        </>
                                    ) : (
                                        flexRender(cell.column.columnDef.cell, cell.getContext())
                                    )}
                                </Box>
                            </TableCell>
                        ))}
                    </TableRow>
                );
            })}
        </TableBody>
    );
}

export default CollectionDataTableBody;
