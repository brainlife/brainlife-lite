import { ICollectionDataset, IDataset } from '@/models/Dataset.model';
import { Autocomplete, Box, TextField } from '@mui/material';
import { Column, Table } from '@tanstack/react-table';
import { useMemo } from 'react';

function CollectionsDataTableHeaderFilterAnnotations({
    column,
    table,
}: {
    table: Table<ICollectionDataset>;
    column: Column<IDataset, unknown>;
}) {
    const currentFilterValue = column.getFilterValue() as string | undefined;
    const allRows = table.getCoreRowModel().rows;

    const options = useMemo(() => {
        const distinctAnnotations = new Set<string>();
        for (const row of allRows) {
            row.original.dataset?.tags?.forEach((annotation) => {
                distinctAnnotations.add(annotation);
            });
        }
        return Array.from(distinctAnnotations);
    }, [allRows]);

    return (
        <Box sx={{ padding: '6px' }}>
            <Autocomplete
                options={options}
                value={currentFilterValue ?? null}
                onChange={(_, newVal) => column.setFilterValue(newVal)}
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
                        placeholder="filter..."
                        value={currentFilterValue}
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

export default CollectionsDataTableHeaderFilterAnnotations;
