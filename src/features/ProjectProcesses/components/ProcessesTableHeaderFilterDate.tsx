import { ITask } from '@/models/Instance.model';
import { Box, IconButton, TextField, Typography } from '@mui/material';
import { Column, Table } from '@tanstack/react-table';
import { XIcon } from 'lucide-react';
import { useCallback } from 'react';

function ProcessesTableHeaderFilterDate({ column }: { table: Table<ITask>; column: Column<ITask, unknown> }) {
    const currentFilterValue = column.getFilterValue() as [string | undefined, string | undefined] | undefined;

    const from = currentFilterValue?.[0];

    const to = currentFilterValue?.[1];

    const handleUpdateFilterFrom = useCallback(
        (newVal: string | undefined | null) => {
            if (!newVal && !to) {
                column.setFilterValue(undefined);
                return;
            }
            column.setFilterValue([newVal ? newVal : undefined, to]);
        },
        [column, to]
    );

    const handleUpdateFilterTo = useCallback(
        (newVal: string | undefined | null) => {
            if (!from && !newVal) {
                column.setFilterValue(undefined);
                return;
            }

            column.setFilterValue([from, newVal ? newVal : undefined]);
        },
        [column, from]
    );

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', padding: '8px 6px' }}>
            <TextField
                value={from ?? ''}
                onChange={(event) => handleUpdateFilterFrom(event.target.value)}
                label="from"
                slotProps={{
                    inputLabel: { shrink: true },
                    input: {
                        sx: { fontSize: '12px' },
                        endAdornment: (
                            <IconButton
                                size="small"
                                sx={{ padding: '2px', marginLeft: '8px' }}
                                onClick={() => handleUpdateFilterFrom(null)}
                            >
                                <XIcon color="red" size={16} />
                            </IconButton>
                        ),
                    },
                }}
                size="small"
                type="date"
            />
            <Typography sx={{ margin: '0 8px' }}>to</Typography>
            <TextField
                value={to ?? ''}
                onChange={(event) => handleUpdateFilterTo(event.target.value)}
                label="to"
                slotProps={{
                    inputLabel: { shrink: true },
                    input: {
                        sx: { fontSize: '12px' },
                        endAdornment: (
                            <IconButton
                                size="small"
                                sx={{ padding: '2px', marginLeft: '8px' }}
                                onClick={() => handleUpdateFilterTo(null)}
                            >
                                <XIcon color="red" size={16} />
                            </IconButton>
                        ),
                    },
                }}
                size="small"
                type="date"
            />
        </Box>
    );
}

export default ProcessesTableHeaderFilterDate;
