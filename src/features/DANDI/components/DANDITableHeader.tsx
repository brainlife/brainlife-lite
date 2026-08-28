import { Typography } from '@mui/material';
import type { DANDITableHeaderContext } from '../hooks/useDANDITableState';

function DANDITableHeader({ column }: DANDITableHeaderContext) {
    return <Typography variant="body2">{column.id}</Typography>;
}

export default DANDITableHeader;
