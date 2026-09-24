import { Box, Typography } from '@mui/material';
import type { EmberTableHeaderContext } from '../hooks/useEmberTableState';

function EmberTableHeader({ column }: EmberTableHeaderContext) {
    return (
        <Box sx={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2">{column.id}</Typography>
        </Box>
    );
}

export default EmberTableHeader;
