import theme from '@/theme';
import { ChakraProvider } from '@chakra-ui/react';
import { Box, Card, CardContent } from '@mui/material';
import ProjectProcessingPipeline from '../ProjectProcessingPipeline/ProjectProcessingPipeline';

function ProjectPipeline() {
    return (
        <Box>
            <Card sx={{ borderRadius: 0, borderTop: '4px solid', borderColor: 'primary.light', marginTop: '1rem' }}>
                <CardContent sx={{ padding: 0, paddingBottom: '0 !important' }}>
                    <ChakraProvider theme={theme}>
                        <ProjectProcessingPipeline />
                    </ChakraProvider>
                </CardContent>
            </Card>
        </Box>
    );
}

export default ProjectPipeline;
