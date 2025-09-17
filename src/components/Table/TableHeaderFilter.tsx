import { Badge, Box, IconButton, Popover } from '@mui/material';
import { Column } from '@tanstack/react-table';
import { Filter, XCircle } from 'lucide-react';
import { PropsWithChildren, useCallback, useState } from 'react';

function TableHeaderFilter<T>({ column, children }: PropsWithChildren<{ column: Column<T, unknown> }>) {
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
                {children}
            </Popover>
        </Box>
    );
}

export default TableHeaderFilter;
