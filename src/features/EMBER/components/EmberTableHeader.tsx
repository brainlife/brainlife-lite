import { Typography } from '@mui/material';
import type { EmberTableHeaderContext } from '../hooks/useEmberTableState';

function EmberTableHeader({ column }: EmberTableHeaderContext) {
    return <Typography variant="body2">{column.id}</Typography>;
}

export default EmberTableHeader;
