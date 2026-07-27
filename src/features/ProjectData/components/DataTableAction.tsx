import VisualizeDatatypeButton from '@/components/VisualizeDatatypeButton';
import { IDataset } from '@/models/Dataset.model';
import { Box } from '@mui/material';
import { ChevronDown, Eye } from 'lucide-react';
import type { DataTableCellContext } from '../hooks/useDataTableState';
import { useQuery } from '@tanstack/react-query';
import { datatypeQueries } from '@/hooks/datatypeQueries';

export function DataTableAction({ row }: DataTableCellContext) {
    const { data: datatypeMap } = useQuery(datatypeQueries.datatypeMap());
    const dataset: IDataset = {
        ...row.original,
        datatype: datatypeMap?.get(row.original.datatype)?.datatype ?? undefined,
    };

    if (row.getIsGrouped()) {
        return null;
    }

    return (
        <Box>
            <VisualizeDatatypeButton
                disableElevation
                dataset={dataset}
                openInModal
                variant="contained"
                sx={{ fontSize: '9px', padding: '2px 4px' }}
            >
                <Eye size={12} style={{ marginRight: '4px' }} />
                Visualize
                <ChevronDown size={12} style={{ marginLeft: '4px' }} />
            </VisualizeDatatypeButton>
        </Box>
    );
}
