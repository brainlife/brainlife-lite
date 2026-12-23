import { resourceQueries } from '@/domains/resource/resourceQueries';
import { Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import ResourceProjectUsage from './ResourceProjectUsage';
import ResourceUsageChart from './ResourceUsageChart';

/** The Usage tab of a resource: execution counts for everyone who can see it, per-project totals for its admins. */
function ResourceUsage() {
    const { resourceId } = useParams<{ resourceId: string }>();
    const { data: resource } = useQuery(resourceQueries.resource.byId(resourceId));

    if (!resource) return null;

    return (
        <Stack gap={2}>
            <ResourceUsageChart resource={resource} />
            {resource._canedit && <ResourceProjectUsage resource={resource} />}
        </Stack>
    );
}

export default ResourceUsage;
