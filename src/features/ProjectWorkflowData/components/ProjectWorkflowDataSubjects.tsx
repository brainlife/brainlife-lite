import { AddIcon } from '@chakra-ui/icons';
import { Button } from '@chakra-ui/react';
import { Box } from '@mui/material';

function ProjectWorkflowDataSubjects() {
    return (
        <Box>
            <Box display="flex" justifyContent="flex-end">
                <Button mt="4" ml="8" h="40px" w="220px" leftIcon={<AddIcon />} size="lg" colorScheme="primary">
                    Upload subject data
                </Button>
            </Box>
        </Box>
    );
}

export default ProjectWorkflowDataSubjects;
