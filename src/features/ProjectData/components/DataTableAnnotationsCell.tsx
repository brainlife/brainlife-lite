import { Typography } from '@mui/material';
import type { DataTableCellContext } from '../hooks/useDataTableState';

export function DataTableAnnotationsCell({ getValue }: DataTableCellContext) {
    const annotations = getValue<string[]>() ?? [];
    if (annotations.length === 0) return null;

    return (
        <Typography variant="data" className="line-clamp-1">
            {annotations.join(' · ')}
        </Typography>
    );
}
