import OverviewLayout from '@/ui/Layout/OverviewLayout';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import ResourcePageHeader from './ResourcePageHeader';
import ResourcePageSidebar from './ResourcePageSidebar';
import ResourceSectionApps from './ResourceSectionApps';
import ResourceSectionConfiguration from './ResourceSectionConfiguration';
import ResourceQueueMetrics from '../ResourceAwsBatch/ResourceQueueMetrics';

function ResourceOverview() {
    const { resourceId } = useParams<{ resourceId: string }>();
    const { data: resource } = useQuery(resourceQueries.resource.byId(resourceId));
    const { data: taskData } = useQuery(resourceQueries.tasks.byResourceId(resourceId));

    if (!resource) return null;

    const runningJobCount = resource.active ? taskData?.running.length : 0;

    return (
        <OverviewLayout
            header={<ResourcePageHeader resource={resource} runningJobCount={runningJobCount} />}
            main={
                <>
                    <ResourceSectionApps resource={resource} />
                    <ResourceSectionConfiguration resource={resource} />
                    {resource.resource_type === 'aws_batch' && <ResourceQueueMetrics resourceId={resource._id} />}
                </>
            }
            sidebar={<ResourcePageSidebar resource={resource} />}
        />
    );
}

export default ResourceOverview;
