import TaskStatusIcon from '@/components/TaskStatusIcon';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { Box, FormControl, MenuItem, Select, Typography } from '@mui/material';
import { Column, Table } from '@tanstack/react-table';
import { useCallback } from 'react';

function ProcessesTableHeaderFilterStatus({ column }: { column: Column<ITask, unknown>; table: Table<ITask> }) {
    const currentFilterValue = column.getFilterValue() as string | undefined;
    const uniqueValues: string[] = Array.from(column.getFacetedUniqueValues().keys());

    const handleUpdatefilter = useCallback(
        (newVal: string | undefined | null) => {
            column.setFilterValue(newVal ?? undefined);
        },
        [column]
    );

    return (
        <FormControl size="small" sx={{ padding: '6px', minWidth: '180px', fontSize: '12px' }}>
            <Select
                onChange={(event) => handleUpdatefilter(event.target.value)}
                displayEmpty
                size="small"
                value={currentFilterValue ?? ''}
                // for some reason, size: "small" is bigger than the other mui inputs so we have to manually set the height to 34px
                // which causes the alignment to get messed up. The below code is necessary to center the selected content
                sx={{ height: '34px', '.MuiSelect-select': { display: 'flex', alignItems: 'center' } }}
            >
                <MenuItem disabled value="">
                    <Typography
                        sx={{ marginLeft: '1rem', textTransform: 'capitalize', fontSize: '12px', color: 'gray' }}
                        variant="body2"
                    >
                        Status
                    </Typography>
                </MenuItem>
                {uniqueValues.map((value) => (
                    <MenuItem
                        key={value}
                        value={value}
                        onClick={() => {
                            column.setFilterValue(value);
                        }}
                        sx={{ display: 'flex' }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <TaskStatusIcon iconSize={18} status={value as ETaskStatus} />
                            <Typography
                                sx={{ marginLeft: '1rem', textTransform: 'capitalize', fontSize: '12px' }}
                                variant="body2"
                            >
                                {value}
                            </Typography>
                        </Box>
                        {/* <div style={{ display: 'flex' }}>
                            <ListItemIcon>
                                <TaskStatusIcon iconSize={18} status={value as ETaskStatus} />
                            </ListItemIcon>
                            <ListItemText
                                slotProps={{ primary: { sx: { fontSize: '12px', textTransform: 'capitalize' } } }}
                                primary={value}
                            />
                        </div> */}
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    );
}

export default ProcessesTableHeaderFilterStatus;
