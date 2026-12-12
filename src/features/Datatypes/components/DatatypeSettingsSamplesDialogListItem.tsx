import DatatypeNext from '@/domains/datatype/DatatypeNext';
import { getDatasetSourceLabel } from '@/features/ProjectData/ProjectData.helpers';
import { IDatasetLite } from '@/domains/dataset/datasetQueries';
import { IApp } from '@/domains/app/App.model';
import { Box, Checkbox, Chip, ListItem, ListItemButton, ListItemIcon, Stack, Typography } from '@mui/material';
import prettyBytes from 'pretty-bytes';

function DatatypeSettingsSamplesDialogListItem({
    dataset,
    datatypeName,
    appsMap,
    alreadyAdded,
    selected,
    onToggle,
}: {
    dataset: IDatasetLite;
    datatypeName: string;
    appsMap: Map<string | undefined, IApp>;
    alreadyAdded: boolean;
    selected: boolean;
    onToggle: (datasetId: string) => void;
}) {
    const datasetId = dataset._id;
    if (!datasetId) return null;

    return (
        <ListItem disablePadding>
            <ListItemButton disabled={alreadyAdded} selected={selected} onClick={() => onToggle(datasetId)} dense>
                <ListItemIcon sx={{ minWidth: 36 }}>
                    <Checkbox
                        size="small"
                        edge="start"
                        disableRipple
                        tabIndex={-1}
                        checked={alreadyAdded || selected}
                    />
                </ListItemIcon>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <DatatypeNext
                        name={datatypeName}
                        useShortName
                        size="md"
                        datatypeTags={dataset.datatype_tags}
                        annotations={dataset.tags}
                    />
                    <Typography variant="caption" color="text.secondary" noWrap component="div">
                        {getDatasetSourceLabel(dataset, appsMap)}
                    </Typography>
                </Box>
                <Stack direction="row" spacing={0.5} alignItems="center" sx={{ ml: 1, flexShrink: 0 }}>
                    {alreadyAdded && <Chip label="Added" size="small" color="success" />}
                    {!!dataset.size && (
                        <Typography variant="caption" color="text.secondary" sx={{ minWidth: 56, textAlign: 'right' }}>
                            {prettyBytes(dataset.size)}
                        </Typography>
                    )}
                </Stack>
            </ListItemButton>
        </ListItem>
    );
}

export default DatatypeSettingsSamplesDialogListItem;
