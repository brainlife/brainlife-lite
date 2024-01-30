import { Box, Heading, Text } from '@chakra-ui/react';
import ProjectTabs from '../components/Project/ProjectTabs';

function ProjectPage() {
    return (
        <Box>
            <Box my={4}>
                <Heading size="md">My Project</Heading>
                <Text color="muted" noOfLines={1}>
                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Rem quod aliquam culpa eligendi, nostrum
                    quos? Deleniti praesentium aut deserunt sequi id dolorem qui assumenda ipsum officia. Voluptas
                    quibusdam necessitatibus pariatur?
                </Text>
            </Box>

            <Box>
                <ProjectTabs />
            </Box>
        </Box>
    );
}

export default ProjectPage;
