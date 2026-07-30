import SidePanelTaskRun from '@/features/ProjectProcessingProcesses/components/SidePanelTaskRun';
import { taskQueries } from '@/hooks/taskQueries';
import { Box, IconButton, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { XIcon } from 'lucide-react';
import usePlaygroundSidePanelState from '../hooks/usePlaygroundSidePanelState';
import { useMemo } from 'react';

function SidePanelContentsTask({ taskId }: { taskId: string | undefined }) {
    const { close } = usePlaygroundSidePanelState();
    const { data: task, isLoading: getTaskIsLoading, isError: getTaskIsError } = useQuery(taskQueries.detail(taskId));

    const subjectSessions = useMemo(() => {
        if (!task?.config?._inputs) return [];
        return task?.config?._inputs?.map((input) => ({
            subject: input.meta?.subject,
            session: input.meta?.session,
        }));
    }, [task?.config?._inputs]);

    if (getTaskIsLoading) {
        return <Skeleton width="100%" height="100%" sx={{ transform: 'none', transformOrigin: '0 0' }} />;
    }

    if (getTaskIsError || !task) {
        return (
            <Typography variant="body2" color="error" sx={{ padding: '1rem' }}>
                There was an error
            </Typography>
        );
    }

    return (
        <Box sx={{ padding: '1rem', width: '100%', overflow: 'auto' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" color="text.primary">
                    Playground: {task.name}
                </Typography>
                <IconButton onClick={() => close()}>
                    <XIcon size={20} color="red" />
                </IconButton>
            </Box>
            <Box>
                {subjectSessions.map((subjectSession) => (
                    <Typography variant="h6" color="gray" key={subjectSession.subject}>
                        {subjectSession.subject}
                        {subjectSession.session ? `/${subjectSession.session}` : ''}
                    </Typography>
                ))}
            </Box>
            <Box sx={{ marginTop: '1rem' }}>
                <SidePanelTaskRun appTask={task} />
            </Box>
        </Box>
    );
}

export default SidePanelContentsTask;
