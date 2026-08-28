import { Box, Typography } from '@mui/material';
import { PropsWithChildren } from 'react';
import type { DataTableHeaderContext } from '../hooks/useDataTableState';

function DataTableHeader({ column }: PropsWithChildren<DataTableHeaderContext>) {
    return (
        <Box sx={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2">{column.id}</Typography>
        </Box>
    );
}

export default DataTableHeader;
