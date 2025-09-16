import DatasetModal from '@/components/DatasetModal/DatasetModal';
import { IDataset } from '@/models/Dataset.model';
import { Box, IconButton, TableBody, TableCell, TableRow, Typography } from '@mui/material';
import { flexRender, Table } from '@tanstack/react-table';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import { useState } from 'react';

function DataTableBody({ table }: { table: Table<IDataset> }) {
    const [datasetModalState, setDatasetModalState] = useState<{
        isOpen: boolean;
        datasetId?: string;
    }>({
        isOpen: false,
        datasetId: undefined,
    });

    return (
        <>
            <DatasetModal
                open={datasetModalState.isOpen}
                datasetId={datasetModalState.datasetId}
                onClose={() => setDatasetModalState({ isOpen: false, datasetId: undefined })}
            />
            <TableBody>
                {table.getRowModel().rows.map((row) => (
                    <TableRow
                        key={row.id}
                        sx={{
                            backgroundColor: row.getIsGrouped() ? 'grey.100' : '',
                            '&:hover': {
                                backgroundColor: row.getIsGrouped() ? 'grey.100' : 'grey.200',
                                cursor: row.getIsGrouped() ? 'default' : 'pointer',
                            },
                        }}
                        onClick={() => {
                            if (row.getIsGrouped()) return;
                            setDatasetModalState({
                                isOpen: true,
                                datasetId: row.original._id,
                            });
                        }}
                    >
                        {row.getVisibleCells().map((cell) => (
                            <TableCell
                                key={cell.id}
                                onClick={(e) => {
                                    if (cell.column.id === 'select' || cell.column.id === 'Actions') {
                                        e.stopPropagation();
                                        e.preventDefault();
                                    }
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    {cell.getIsGrouped() ? (
                                        <>
                                            <IconButton
                                                onClick={row.getToggleExpandedHandler()}
                                                aria-label={row.getIsExpanded() ? 'collapse' : 'expand'}
                                                size="small"
                                                sx={{ mr: 2, color: 'secondary.main' }}
                                            >
                                                {row.getIsExpanded() ? (
                                                    <ChevronUpIcon size={16} />
                                                ) : (
                                                    <ChevronDownIcon size={16} />
                                                )}
                                            </IconButton>
                                            <Typography variant="body2" sx={{ mr: 2, color: 'secondary.main' }}>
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
        </>
    );
}

export default DataTableBody;
