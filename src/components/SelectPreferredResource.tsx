import { projectQueries } from '@/hooks/projectQueries';
import useGetBestResourcesByGroupId from '@/hooks/useGetBestResourcesByGroupId';
import { FormControl, MenuItem, Select, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

function SelectPreferredResource({
    onSelectResource,
    selectedResourceId,
    appRepo,
}: {
    onSelectResource: (resourceId: string) => void;
    selectedResourceId: string;
    appRepo: string;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { data: resources } = useGetBestResourcesByGroupId(project?.group_id?.toString(), appRepo);

    return (
        <FormControl size="small" sx={{ my: 2, width: '100%' }}>
            <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>
                Select Preferred Resource
            </Typography>
            <Select
                displayEmpty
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
