import { Box, Typography } from '@mui/material';
import type { DANDITableHeaderContext } from '../hooks/useDANDITableState';

function DANDITableHeader({ column }: DANDITableHeaderContext) {
    return (
        <Box sx={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2">{column.id}</Typography>
        </Box>
    );
}

export default DANDITableHeader;
