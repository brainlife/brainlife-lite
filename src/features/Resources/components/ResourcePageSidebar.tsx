import { IResource } from '@/domains/resource/Resource.model';
import { Stack } from '@mui/material';
import ResourceSectionPeople from './ResourceSectionPeople';
import ResourceSectionProjects from './ResourceSectionProjects';
import ResourceSectionStatus from './ResourceSectionStatus';

function ResourcePageSidebar({ resource }: { resource: IResource }) {
    return (
        <Stack spacing={2}>
            <ResourceSectionStatus resource={resource} />

            <ResourceSectionProjects resource={resource} />

            <ResourceSectionPeople resource={resource} />
        </Stack>
    );
}

export default ResourcePageSidebar;
