import useGetSubjectsForProject from '@/hooks/useGetSubjectsForProject';
import { Box, Skeleton, Stat, StatLabel, StatNumber, Text } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';

function SummarySubjects() {
    const { projectId } = useParams<{ projectId: string }>();

    const { data: subjects, isLoading, isError } = useGetSubjectsForProject(projectId);

    if (isLoading) {
        return <Skeleton h="65px" />;
    }

    if (isError) {
        return <Text color="error">There was an error retrieving datasets for this project.</Text>;
    }

    return (
        <Box display="flex" alignItems="center" h="100%">
            <Stat>
                <StatLabel mb="4" color="gray" fontWeight="bold">
                    Subjects
                </StatLabel>
                <StatNumber fontSize="xl">{subjects?.length}</StatNumber>
            </Stat>
        </Box>
    );
}

export default SummarySubjects;
