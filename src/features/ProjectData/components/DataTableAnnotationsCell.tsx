import { Typography } from '@mui/material';
import type { DataTableCellContext } from '../hooks/useDataTableState';

export function DataTableAnnotationsCell({ getValue }: DataTableCellContext) {
    const annotations = getValue<string[]>() ?? [];
    if (annotations.length === 0) return null;

    return (
        <Typography variant="caption" className="line-clamp-1" sx={{ fontSize: '10px' }}>
            {annotations.join(' · ')}
        </Typography>
    );
}
