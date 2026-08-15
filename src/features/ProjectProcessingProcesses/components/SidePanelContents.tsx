import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { IInstance } from '@/models/Instance.model';
import { isAutomation } from '@/utils/instance.helpers';
import { Box, Button, IconButton, Stepper, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Bot, Shapes, XIcon } from 'lucide-react';
import { memo, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { TProcessesSelectionType } from '../hooks/useProcessesSidePanelState';
import SidePanelTask from './SidePanelTask';

function SidePanelContents({
    selectedItem,
    onCloseSidePanel,
}: {
    selectedItem: TProcessesSelectionType | undefined;
    onCloseSidePanel: () => void;
}) {
    const navigate = useNavigate();

    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { data: instancesTasks, isLoading } = useQuery(instanceTasksCompositeQueries.group.id(data?.group_id));

    const instanceTasks = useMemo(() => {
        if (!selectedItem || isLoading || !instancesTasks) return undefined;

        const pipelineInstanceTasks = instancesTasks.filter((x) => isAutomation(x.instance));
        const playgroundInstanceTasks = instancesTasks.filter((x) => !isAutomation(x.instance));

        if (selectedItem.type === 'pipeline') {
            const byInstanceId = pipelineInstanceTasks.find((entry) => entry.instance._id === selectedItem.id);
            if (byInstanceId) return byInstanceId;

            // Deep links from rule summary historically used a task id
            return pipelineInstanceTasks.find((entry) => entry.tasks.some((task) => task._id === selectedItem.id));
        }

        return playgroundInstanceTasks.find((entry) => entry.instance._id === selectedItem.id);
    }, [instancesTasks, isLoading, selectedItem]);

    useEffect(() => {
        if (!instancesTasks || isLoading || !selectedItem) return;
        if (instanceTasks === undefined) {
            onCloseSidePanel();
        }
    }, [instanceTasks, instancesTasks, isLoading, onCloseSidePanel, selectedItem]);

    const selectedInstance = instanceTasks?.instance as IInstance | undefined;
    const ruleSubject = selectedInstance?.config?.rule_subject;
    const ruleSession = selectedInstance?.config?.rule_session;
    const selectedProcessName = selectedInstance?.name || selectedInstance?.desc || 'Process';

    return (
        <Box sx={{ paddingX: '1rem', width: '100%', height: '100%', overflowY: 'auto' }}>
            <Box style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0' }}>
                <Box>
                    {selectedItem?.type === 'playground' ? (
                        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }} color="primary">
                            <Shapes style={{ marginRight: '8px' }} size={20} />
                            {selectedProcessName}
                        </Typography>
                    ) : (
                        (ruleSubject || ruleSession) && (
                            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }} color="primary">
                                <Bot style={{ marginRight: '8px' }} size={20} />
                                {ruleSubject} {ruleSession ? `/ ${ruleSession}` : ''}
                            </Typography>
                        )
                    )}
                </Box>
                <Box>
                    {selectedItem?.type === 'playground' && (
                        <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            disableElevation
                            onClick={() => {
                                onCloseSidePanel();
                                navigate(`/projects/${projectId}/processing/processes/${selectedItem.id}/playground`);
                            }}
                            sx={{ marginRight: '8px' }}
                        >
                            Edit
                        </Button>
                    )}
                    <IconButton onClick={() => onCloseSidePanel()}>
                        <XIcon color="red" size={18} />
                    </IconButton>
                </Box>
            </Box>
            {(instanceTasks?.tasks.length ?? 0) === 0 ? (
                <Typography variant="body1" color="warning">
                    No tasks
                </Typography>
            ) : (
                <Stepper
                    orientation="vertical"
                    nonLinear
                    sx={{
                        width: '100%',
                        marginBottom: '3rem',
                        '.MuiStepConnector-root, .MuiStepContent-root': { marginLeft: '14px' },
                    }}
                >
                    {(instanceTasks?.tasks ?? []).map((appTask, index) => (
                        <SidePanelTask key={appTask?._id || index} isSelected={false} appTask={appTask} />
                    ))}
                </Stepper>
            )}
        </Box>
    );
}

const Memoized = memo(SidePanelContents);
export default Memoized;
