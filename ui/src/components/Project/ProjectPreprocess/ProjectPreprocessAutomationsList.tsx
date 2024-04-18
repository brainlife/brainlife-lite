import { AddIcon } from '@chakra-ui/icons';
import { Box, Button } from '@chakra-ui/react';
import useGetPipelines from '../../../hooks/useGetPipelines';
import ProjectPreprocessAutomationsListItem from './ProjectPreprocessAutomationsListItem';

function ProjectPreProcessAutomationsList() {
    const { pipelines } = useGetPipelines();
    return (
        <Box>
            <Box display="flex" mb="4">
                <Button colorScheme="primary" leftIcon={<AddIcon />}>
                    Create new automation
                </Button>
            </Box>
            {pipelines.map((pipeline) => (
                <ProjectPreprocessAutomationsListItem key={pipeline._id} {...pipeline} />
            ))}
        </Box>
    );
}

export default ProjectPreProcessAutomationsList;
