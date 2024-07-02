import { Box, Skeleton, Text } from '@chakra-ui/react';
import useGetTasks from '../../hooks/useGetTasks';
import ProjectAnalysisListItem from './ProjectAnalysisListItem';
import { useParams } from 'react-router-dom';
import useGetProjectById from '../../hooks/useGetProjectById';
import JupyterNotebook from './JupyterNotebook';
import { ITask } from '../../models/Analysis.model';
import { useState } from 'react';

function ProjectAnalyses() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project, isLoading: getProjectIsLoading, isError: getProjectIsError } = useGetProjectById(projectId);
    const { data, isLoading: getAnalysesIsLoading, isError: getAnalysesIsError } = useGetTasks(project?.group_id);
    const [currentJupyterNotebook, setCurrentJupyterNotebook] = useState<ITask>();

    if (getProjectIsLoading || getAnalysesIsLoading) {
        return (
            <Box my="6">
                <Skeleton mb="2" h="100px" />
                <Skeleton mb="2" h="100px" />
                <Skeleton mb="2" h="100px" />
                <Skeleton mb="2" h="100px" />
            </Box>
        );
    }

    if (getProjectIsError || getAnalysesIsError) {
        return (
            <Text my="6" color="error">
                There was an error
            </Text>
        );
    }

    const handleOpenJupyterNotebook = (task: ITask) => {
        setCurrentJupyterNotebook(task);
    };

    return (
        <Box my="6" mb="12">
            <JupyterNotebook
                analysis={currentJupyterNotebook}
                isOpen={!!currentJupyterNotebook}
                onClose={() => setCurrentJupyterNotebook(undefined)}
            />
            {(data?.tasks || []).map((task) => (
                <ProjectAnalysisListItem key={task._id} {...task} onOpenJupyterNotebook={handleOpenJupyterNotebook} />
            ))}
        </Box>
    );
}

export default ProjectAnalyses;
