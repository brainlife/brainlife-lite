import { ICollection } from '@/domains/collection/Collection.model';
import { Autocomplete, Box, TextField } from '@mui/material';
import { Column } from '@tanstack/react-table';
import { useCallback } from 'react';

function AppsTableHeaderFilterName({ column }: { column: Column<ICollection, unknown> }) {
    const currentFilterValue = column.getFilterValue() as string | undefined;
    const uniqueValues: string[] = Array.from(column.getFacetedUniqueValues().keys()).filter(
        (val) => val !== undefined && val !== null && val !== ''
    );

    const handleUpdateFilter = useCallback(
        (newVal: string | null | undefined) => {
            column.setFilterValue(newVal ?? undefined);
        },
        [column]
    );
    return (
        <Box sx={{ padding: '6px' }}>
            <Autocomplete
                options={uniqueValues}
                size="small"
                value={currentFilterValue}
                onChange={(_, newVal) => handleUpdateFilter(newVal ?? null)}
                renderOption={(props, option, _state, ownerState) => {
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
                        slotProps={{
                            input: {
                                sx: { fontSize: '12px', minWidth: '180px' },
                                ...params.InputProps,
                            },
                            inputLabel: params.InputLabelProps,
                        }}
                        placeholder="type..."
                        value={currentFilterValue}
                        size="small"
                    />
                )}
            />
        </Box>
    );
}

export default AppsTableHeaderFilterName;
