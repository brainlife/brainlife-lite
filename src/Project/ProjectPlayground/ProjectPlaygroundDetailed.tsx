import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Heading } from '@chakra-ui/react';
import { PlayIcon } from 'lucide-react';
import Datatype from '../../components/Datatype';
import JobDetailedView from '../../components/JobDetailedView';

function ProjectPlaygroundDetailed() {
    return (
        <Box>
            <Box display="flex">
                <Box mb="8">
                    <JobDetailedView />
                </Box>
                <Box width="50px" minW="50px"></Box>
                <Box width="200px" minW="200px">
                    <Box position="sticky" top="10">
                        <Button colorScheme="green" width="100%" size="sm" leftIcon={<AddIcon />} mb="2">
                            Add data to playground
                        </Button>
                        <Button
                            colorScheme="blue"
                            width="100%"
                            size="sm"
                            leftIcon={<PlayIcon size={16} />}
                            my="1"
                            mb="4"
                        >
                            Run app on data
                        </Button>
                        <Heading size="sm">Data in this Playground:</Heading>
                        <Box my="4">
                            <Datatype name="freesurfer" supportsJupyterNotebook datatypeTags={[]} />
                        </Box>
                        <Box my="4">
                            <Datatype name="mask" supportsJupyterNotebook={false} datatypeTags={[]} />
                        </Box>
                        <Box my="4">
                            <Datatype name="dwi" supportsJupyterNotebook datatypeTags={[]} />
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectPlaygroundDetailed;
