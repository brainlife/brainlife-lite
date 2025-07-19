import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { Autocomplete, Box, IconButton, Popover, TextField } from '@mui/material';
import { Column, Table } from '@tanstack/react-table';
import { Filter } from 'lucide-react';
import { useCallback, useState } from 'react';

function ProcessesTableHeaderFilter({
    table,
    column,
}: {
    table: Table<IFlowchartTask>;
    column: Column<IFlowchartTask, unknown>;
}) {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const open = Boolean(anchorEl);

    const currentFilterValue = column.getFilterValue() as string | undefined;
    const uniqueValues: string[] = Array.from(column.getFacetedUniqueValues().keys());

    const handleUpdatefilter = useCallback(
        (newVal: string | undefined | null) => {
            column.setFilterValue(newVal ?? undefined);
        },
        [column]
    );

    return (
        <Box>
            <IconButton sx={{ marginLeft: '4px' }} size="small" onClick={(event) => setAnchorEl(event.currentTarget)}>
                <Filter size="16" color="gray" />
            </IconButton>
            <Popover
                anchorEl={anchorEl}
                open={open}
                onClose={() => setAnchorEl(null)}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
            >
                <Box>
                    <Autocomplete
                        options={uniqueValues}
                        value={currentFilterValue ?? null}
                        onChange={(_, newVal) => handleUpdatefilter(newVal)}
                        // renderOption={(props) => <Box component="li" {...props} />}
                        renderOption={(props, option, state, ownerState) => {
                            const { key, ...optionProps } = props;
                            return (
                                <Box key={key} component="li" sx={{ fontSize: '12px' }} {...optionProps}>
                                    {ownerState.getOptionLabel(option)}
                                </Box>
                            );
                        }}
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
            </Popover>
        </Box>
    );
}

export default ProcessesTableHeaderFilter;
