import VisualizeDatatypeButton from '@/domains/dataset/VisualizeDatatypeButton';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { Box, IconButton, Tooltip } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Eye, Play } from 'lucide-react';
import { useMemo, useState, type ComponentType } from 'react';
import type { DataTableCellContext } from '../hooks/useDataTableState';

export type AddToProcessDialogComponent = ComponentType<{
    open: boolean;
    datasetIds: string[];
    onClose: () => void;
}>;

export function DataTableAction({
    row,
    table,
    AddToProcessDialog,
}: DataTableCellContext & { AddToProcessDialog?: AddToProcessDialogComponent }) {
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
            <VisualizeDatatypeButton
                hideTrigger
                menuAnchorEl={vizMenuAnchor}
                onMenuClose={() => setVizMenuAnchor(null)}
                dataset={dataset}
                availableDatasets={availableDatasets}
                openInModal
            />
            {AddToProcessDialog && (
                <>
                    <Tooltip title="Add to process">
                        <IconButton
                            size="small"
                            aria-label="Add to process"
                            disabled={!dataset._id}
                            onClick={() => setAddToProcessIsOpen(true)}
                            sx={{ p: 0.5 }}
                        >
                            <Play size={16} />
                        </IconButton>
                    </Tooltip>
                    {addToProcessIsOpen && (
                        <AddToProcessDialog
                            open={addToProcessIsOpen}
                            datasetIds={dataset._id ? [dataset._id] : []}
                            onClose={() => setAddToProcessIsOpen(false)}
                        />
                    )}
                </>
            )}
        </Box>
    );
}
