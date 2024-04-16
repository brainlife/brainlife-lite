import { Box, Link } from '@chakra-ui/react';
import useGetPipelines from '../../../hooks/useGetPipelines';
import ProjectPreprocessAutomationsListItem from './ProjectPreprocessAutomationsListItem';

function ProjectPreProcessAutomationsList() {
    const { pipelines, count } = useGetPipelines();
    return (
        <Box>
            {pipelines.map((pipeline) => (
                <ProjectPreprocessAutomationsListItem key={pipeline._id} {...pipeline} />
            ))}
        </Box>
    );
}

export default ProjectPreProcessAutomationsList;
