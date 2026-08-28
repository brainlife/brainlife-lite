import VisualizeDatatypeButton from '@/components/VisualizeDatatypeButton';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { IDataset } from '@/models/Dataset.model';
import { Box, IconButton, Tooltip } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Eye, List } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { DataTableCellContext } from '../hooks/useDataTableState';
import DataTableActionAddToProcessDialog from './DataTableActionAddToProcessDialog';

export function DataTableAction({ row, table }: DataTableCellContext) {
    const { data: datatypeMap } = useQuery(datatypeQueries.datatypeMap());
    const [vizMenuAnchor, setVizMenuAnchor] = useState<HTMLElement | null>(null);
    const [addToProcessIsOpen, setAddToProcessIsOpen] = useState(false);

    const dataset: IDataset = useMemo(
        () => ({
            ...row.original,
            datatype: datatypeMap?.get(row.original.datatype)?.datatype ?? undefined,
        }),
        [datatypeMap, row.original]
    );

    const availableDatasets: IDataset[] | undefined = useMemo(() => {
        if (!vizMenuAnchor) return undefined;
        return table.options.data.map((item) => ({
            ...item,
            datatype: datatypeMap?.get(item.datatype)?.datatype ?? undefined,
        }));
    }, [datatypeMap, table.options.data, vizMenuAnchor]);

    if (row.getIsGrouped()) {
        return null;
    }

    return (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Tooltip title="Visualize">
                <IconButton
                    size="small"
                    aria-label="Visualize"
                    onClick={(event) => setVizMenuAnchor(event.currentTarget)}
                    sx={{ p: 0.5 }}
                >
                    <Eye size={16} />
                </IconButton>
            </Tooltip>
            {vizMenuAnchor && (
                <VisualizeDatatypeButton
                    hideTrigger
                    menuAnchorEl={vizMenuAnchor}
                    onMenuClose={() => setVizMenuAnchor(null)}
                    dataset={dataset}
                    availableDatasets={availableDatasets}
                    openInModal
                />
            )}
            <Tooltip title="Add to process">
                <IconButton
                    size="small"
                    aria-label="Add to process"
                    disabled={!dataset._id}
                    onClick={() => setAddToProcessIsOpen(true)}
                    sx={{ p: 0.5 }}
                >
                    <List size={16} />
                </IconButton>
            </Tooltip>
            {addToProcessIsOpen && (
                <DataTableActionAddToProcessDialog
                    open={addToProcessIsOpen}
                    datasetIds={dataset._id ? [dataset._id] : []}
                    onClose={() => setAddToProcessIsOpen(false)}
                />
            )}
        </Box>
    );
}
