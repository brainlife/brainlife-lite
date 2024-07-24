import { Box } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';

function ProjectWorkflowAutomationsListManual() {
    const { projectId } = useParams<{ projectId: string }>();

    // if (isError) {
    //     return (
    //         <Text mt="4" color="error">
    //             There was an error loading pipelines, please try again later.
    //         </Text>
    //     );
    // }

    // if (!data || isLoading) {
    //     return (
    //         <Box>
    //             <Skeleton height="80px" />
    //         </Box>
    //     );
    // }

    return (
        <Box>
            {[].map((pipeline) => (
                <>tbd</>
                // <ProjectWorkflowAutomationsListItem key={pipeline._id} {...pipeline} />
            ))}
        </Box>
    );
}

export default ProjectWorkflowAutomationsListManual;
