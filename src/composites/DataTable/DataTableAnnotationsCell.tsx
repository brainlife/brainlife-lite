import { Typography } from '@mui/material';
import type { DataTableCellContext } from './useDataTableState';
import { lineClampSx } from '@/ui/sx.helpers';

export function DataTableAnnotationsCell({ getValue }: DataTableCellContext) {
    const annotations = getValue<string[]>() ?? [];
    if (annotations.length === 0) return null;

    return (
        <Typography sx={lineClampSx(1)} variant="data">
            {annotations.join(' · ')}
        </Typography>
    );
}
