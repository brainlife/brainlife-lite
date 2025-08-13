import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import useGetInstanceAndTasksFromId from '@/features/ProjectProcessingPlayground/hooks/useGetInstanceAndTasksById';
import { EDefaultBrainlifeServices } from '@/features/ProjectProcessingPlayground/ProjectProcessingPlayground.types';
import { ETaskStatus } from '@/models/Instance.model';
import { isSecondaryTaskServiceName } from '@/utils/Task.helpers';
import { Box, IconButton, Skeleton, Stepper, Typography } from '@mui/material';
import { Bot, XIcon } from 'lucide-react';
import { memo, useContext, useEffect, useMemo } from 'react';
import SidePanelTask from './SidePanelTask';
import { SidePanelContext } from '../Contexts/SidePanelContext';

function SidePanelContents({
    selectedTask,
    onCloseSidePanel,
}: {
    selectedTask: IFlowchartTask | undefined;
    onCloseSidePanel: () => void;
}) {
    const context = useContext(SidePanelContext);
    console.log({ context });

    useEffect(() => {
        if (context?.expanded && !selectedTask) {
            context.close();
        } else if (!context?.expanded && selectedTask) {
            context?.open();
        }
    }, [context, selectedTask]);

    const { data, isLoading } = useGetInstanceAndTasksFromId(selectedTask?.instance_id);
    const ruleSubject = data?.instance.config?.rule_subject;
    const ruleSession = data?.instance.config?.rule_session;

    const appTasks: IFlowchartTask[] = useMemo(() => {
        return (data?.tasks || [])
            .filter(
                (task) =>
                    task.status !== ETaskStatus.REMOVED &&
                    task.service !== EDefaultBrainlifeServices.APPSTAGE &&
                    !isSecondaryTaskServiceName(task.service || '')
            )
            .sort((a, b) => new Date(a.start_date || '').valueOf() - new Date(b.start_date || '').valueOf());
    }, [data?.tasks]);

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
        <Box sx={{ paddingX: '1rem', width: '100%', height: '100%', overflowY: 'auto' }}>
            <Box style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0' }}>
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
            <Stepper
                orientation="vertical"
                activeStep={2}
                nonLinear
                sx={{
                    width: '100%',
                    marginBottom: '3rem',
                    '.MuiStepConnector-root, .MuiStepContent-root': { marginLeft: '14px' },
                }}
            >
                {appTasks.map((appTask, index) => {
                    return (
                        <SidePanelTask
                            key={appTask?._id || index}
                            isSelected={selectedTask?._id === appTask?._id}
                            appTask={appTask}
                            tasks={data?.tasks || []}
                        />
                    );
                })}
            </Stepper>
        </Box>
    );
}

const MemoizedSidePanelContents = memo(SidePanelContents);
export default MemoizedSidePanelContents;
