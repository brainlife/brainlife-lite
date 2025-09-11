import { ITask } from '@/models/Instance.model';
import { Autocomplete, Box, TextField } from '@mui/material';
import { Column, Table } from '@tanstack/react-table';
import { useCallback } from 'react';

function ProcessesTableHeaderFilterAutocomplete({ column }: { table: Table<ITask>; column: Column<ITask, unknown> }) {
    const currentFilterValue = column.getFilterValue() as string | undefined;
    const uniqueValues: string[] = Array.from(column.getFacetedUniqueValues().keys()).filter(
        (val) => val !== undefined && val !== null && val !== ''
    );

    const handleUpdatefilter = useCallback(
        (newVal: string | undefined | null) => {
            column.setFilterValue(newVal ?? undefined);
        },
        [column]
    );

    return (
        <Box sx={{ padding: '6px' }}>
            <Autocomplete
                options={uniqueValues}
                value={currentFilterValue ?? null}
                onChange={(_, newVal) => handleUpdatefilter(newVal)}
                renderOption={(props, option, state, ownerState) => {
                    const { key, ...optionProps } = props;
                    return (
                        <Box key={key} component="li" sx={{ fontSize: '12px' }} {...optionProps}>
                            {ownerState.getOptionLabel(option)}
                        </Box>
                    );
                }}
                slotProps={{ paper: { sx: { fontSize: '12px' } } }}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        placeholder="filter by app..."
                        value={currentFilterValue}
                        onChange={(e) => handleUpdatefilter(e.target.value)}
                        size="small"
                        slotProps={{
                            input: {
                                sx: { fontSize: '12px', minWidth: '180px' },
                                ...params.InputProps,
                            },
                            inputLabel: params.InputLabelProps,
                        }}
                    />
                )}
            />
        </Box>
    );
}

export default ProcessesTableHeaderFilterAutocomplete;
