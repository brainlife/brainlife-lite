import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import useGetInstanceAndTasksFromId from '@/features/ProjectProcessingPlayground/hooks/useGetInstanceAndTasksById';
import { Box, IconButton, Skeleton, Stepper, Typography } from '@mui/material';
import { Bot, XCircle, XIcon } from 'lucide-react';
import TaskStep from './TaskStep';

function SidePanelContents({
    selectedTask,
    onCloseSidePanel,
}: {
    selectedTask: IFlowchartTask | undefined;
    onCloseSidePanel: () => void;
}) {
    const { data, isLoading } = useGetInstanceAndTasksFromId(selectedTask?.instance_id);
    const ruleSubject = data?.instance.config?.rule_subject;
    const ruleSession = data?.instance.config?.rule_session;

    if (isLoading) {
        return (
            <Box sx={{ width: '100%', padding: '1rem' }}>
                <Skeleton height="60px" width="100%" />
                <Box sx={{ margin: '1rem 0', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <Box sx={{ display: 'flex', width: '100%' }}>
                        <Skeleton sx={{ marginRight: '1rem' }} variant="circular" width="40px" height="40px" />
                        <Skeleton height="40px" width="80%" />
                    </Box>
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                </Box>
                <Box sx={{ margin: '1rem 0', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <Box sx={{ display: 'flex', width: '100%' }}>
                        <Skeleton sx={{ marginRight: '1rem' }} variant="circular" width="40px" height="40px" />
                        <Skeleton height="40px" width="80%" />
                    </Box>
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                </Box>
                <Box sx={{ margin: '1rem 0', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <Box sx={{ display: 'flex', width: '100%' }}>
                        <Skeleton sx={{ marginRight: '1rem' }} variant="circular" width="40px" height="40px" />
                        <Skeleton height="40px" width="80%" />
                    </Box>
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                </Box>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                width: '100%',
                height: '100%',
                display: 'flex',
                overflow: 'hidden',
            }}
        >
            <Box sx={{ pt: 1, pl: 2, pr: 2, pb: 4, width: '100%', overflowY: 'auto' }}>
                <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Box>
                        {(ruleSubject || ruleSession) && (
                            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }} color="primary">
                                <Bot style={{ marginRight: '8px' }} size={20} />
                                {ruleSubject} {ruleSession ? `/ ${ruleSession}` : ''}
                            </Typography>
                        )}
                    </Box>
                    <Box>
                        <IconButton onClick={() => onCloseSidePanel()}>
                            <XIcon color="red" size={18} />
                        </IconButton>
                    </Box>
                </Box>
                <Stepper orientation="vertical" activeStep={2} nonLinear sx={{ width: '100%' }}>
                    <TaskStep
                        taskName="FSL Anat (T1)"
                        defaultExpanded={false}
                        status="success"
                        branchName="brainlife/app-fsl-anat"
                        version="v1.1"
                    />
                    <TaskStep
                        taskName="FreeSurfer 7.3.2"
                        defaultExpanded={false}
                        status="success"
                        branchName="brainlife/app-freesurfer"
                        version="7.3.2"
                    />
                    <TaskStep
                        taskName="Multi-Atlas Transfer Tool"
                        defaultExpanded={true}
                        status="in-progress"
                        branchName="bacaron/multiatlastt"
                        version="0.0.10"
                    />
                </Stepper>
            </Box>
        </Box>
    );
}

export default SidePanelContents;
