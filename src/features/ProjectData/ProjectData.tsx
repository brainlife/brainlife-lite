import { datasetQueries } from '@/hooks/datasetQueries';
import Theme from '@/theme';
import { ChakraProvider } from '@chakra-ui/react';
import { Box, Skeleton } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import DataObjects from './components/DataObjects';
import InitialPrompt from './components/InitialPrompt';

function ProjectData() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useQuery(datasetQueries.project.id(projectId, undefined));

    if (isLoading) {
        return (
            <Skeleton
                height="calc(100vh - 14rem)"
                width="100%"
                sx={{ textTransform: 'none', transformOrigin: '0 0', transform: 'none', marginTop: '2rem' }}
            />
        );
    }

    if (data?.datasets.length === 0) {
        return <InitialPrompt />;
    }

    return (
        <Box sx={{ width: '100%' }}>
            <ChakraProvider theme={Theme}>
                <DataObjects />
            </ChakraProvider>
        </Box>
    );
}

export default ProjectData;
