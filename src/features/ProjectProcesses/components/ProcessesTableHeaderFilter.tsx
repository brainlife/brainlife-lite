import { ITask } from '@/models/Instance.model';
import { Badge, Box, IconButton, Popover } from '@mui/material';
import { Column, Table } from '@tanstack/react-table';
import { Filter, XCircle } from 'lucide-react';
import { useCallback, useState } from 'react';
import ProcessesTableHeaderFilterAutocomplete from './ProcessesTableHeaderFilterAutocomplete';
import ProcessesTableHeaderFilterDate from './ProcessesTableHeaderFilterDate';
import ProcessesTableHeaderFilterStatus from './ProcessesTableHeaderFilterStatus';

function ProcessesTableHeaderFilter({ table, column }: { table: Table<ITask>; column: Column<ITask, unknown> }) {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

    const currentFilterValue = column.getFilterValue() as string | undefined;

    const handleUpdatefilter = useCallback(
        (newVal: string | undefined | null) => {
            column.setFilterValue(newVal ?? undefined);
        },
        [column]
    );

    const open = Boolean(anchorEl);

    return (
        <Box>
            <Badge
                badgeContent={
                    currentFilterValue === undefined ? null : (
                        <IconButton sx={{ padding: '2px', top: '4px' }} onClick={() => handleUpdatefilter(undefined)}>
                            <XCircle size={14} color="red" />
                        </IconButton>
                    )
                }
            >
                <IconButton
                    sx={{ marginLeft: '4px' }}
                    size="small"
                    onClick={(event) => setAnchorEl(event.currentTarget)}
                >
                    <Filter size="16" color="gray" fill={currentFilterValue === undefined ? 'white' : 'gray'} />
                </IconButton>
            </Badge>

            <Popover
                anchorEl={anchorEl}
                open={open}
                onClose={() => setAnchorEl(null)}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
            >
                {column.id === 'App' || column.id === 'Resource' || column.id === 'Subject / Session' ? (
                    <ProcessesTableHeaderFilterAutocomplete table={table} column={column} />
                ) : column.id === 'Start Date' || column.id === 'Last Updated' ? (
                    <ProcessesTableHeaderFilterDate table={table} column={column} />
                ) : column.id === 'Status' ? (
                    <ProcessesTableHeaderFilterStatus table={table} column={column} />
                ) : null}
            </Popover>
        </Box>
    );
}

export default ProcessesTableHeaderFilter;
