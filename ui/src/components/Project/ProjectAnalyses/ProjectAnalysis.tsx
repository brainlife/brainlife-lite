import { Box } from '@chakra-ui/react';
import useGetAnalyses from '../../../hooks/useGetAnalyses';
import ProjectAnalysisListItem from './ProjectAnalysisListItem';

function ProjectAnalysis() {
    const analyses = useGetAnalyses();

    return (
        <Box my={6}>
            {analyses.map((analysis) => (
                <ProjectAnalysisListItem key={analysis.id} {...analysis} />
            ))}
        </Box>
    );
}

export default ProjectAnalysis;
