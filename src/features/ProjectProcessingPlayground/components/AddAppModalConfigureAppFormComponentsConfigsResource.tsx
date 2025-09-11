import { projectQueries } from '@/hooks/projectQueries';
import useGetBestResourcesByGroupId from '@/hooks/useGetBestResourcesByGroupId';
import { FormControl, Heading, Select } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

function AddAppModalConfigureAppFormComponentsConfigsResource({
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
        <FormControl my="4">
            <Heading color="primary.400" mb="2" size="xs">
                Select Preferred Resource
            </Heading>
            <Select
                value={selectedResourceId}
                onChange={(event) => onSelectResource(event.target.value)}
                size="sm"
                borderRadius="sm"
            >
                <option value={undefined}>No preference</option>
                {(resources?.considered || []).map((resource) => (
                    <option key={resource._id} value={resource._id}>
                        {resource.name}
                    </option>
                ))}
            </Select>
        </FormControl>
    );
}

export default AddAppModalConfigureAppFormComponentsConfigsResource;
