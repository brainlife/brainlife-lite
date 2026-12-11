import { projectQueries } from '@/domains/project/projectQueries';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import { FormControl, MenuItem, Select, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

function SelectPreferredResource({
    onSelectResource,
    selectedResourceId,
    appRepo,
    hideLabel = false,
}: {
    onSelectResource: (resourceId: string) => void;
    selectedResourceId: string;
    appRepo: string;
    hideLabel?: boolean;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { data: resources } = useQuery(resourceQueries.group.byId(project?.group_id?.toString(), appRepo));

    return (
        <FormControl size="small" sx={{ my: hideLabel ? 0 : 2, width: '100%' }}>
            {!hideLabel && (
                <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>
                    Select Preferred Resource
                </Typography>
            )}
            <Select
                displayEmpty
                fullWidth
                value={selectedResourceId}
                onChange={(event) => onSelectResource(event.target.value)}
                size="small"
            >
                <MenuItem value="">No preference</MenuItem>
                {(resources?.considered || []).map((resource) => (
                    <MenuItem key={resource._id} value={resource._id}>
                        {resource.name}
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    );
}

export default SelectPreferredResource;
