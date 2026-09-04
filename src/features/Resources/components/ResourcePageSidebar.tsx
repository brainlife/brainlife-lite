import { IResource } from '@/models/Resource.model';
import { Stack } from '@mui/material';
import ResourceSectionApps from './ResourceSectionApps';
import ResourceSectionPeople from './ResourceSectionPeople';
import ResourceSectionProjects from './ResourceSectionProjects';
import ResourceSectionStatus from './ResourceSectionStatus';

function ResourcePageSidebar({ resource }: { resource: IResource }) {
    return (
        <Stack spacing={4}>
            <ResourceSectionStatus resource={resource} />

            <ResourceSectionPeople resource={resource} />

            <ResourceSectionProjects resource={resource} />

            <ResourceSectionApps resource={resource} />
        </Stack>
    );
}

export default ResourcePageSidebar;
