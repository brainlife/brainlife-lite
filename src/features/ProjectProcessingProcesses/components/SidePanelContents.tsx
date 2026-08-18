import { instanceQueries } from '@/hooks/instanceQueries';
import { taskQueries } from '@/hooks/taskQueries';
import { Box, Button, IconButton, Stepper, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Bot, Shapes, XIcon } from 'lucide-react';
import { memo, useEffect } from 'react';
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

    const selectedId = selectedItem?.id;
    const {
        data: instance,
        isLoading: instanceLoading,
        isFetched: instanceFetched,
    } = useQuery(instanceQueries.byId(selectedId));

    const shouldResolveAsTask = Boolean(selectedId && instanceFetched && !instance);
    const { data: taskById, isLoading: taskLoading, isFetched: taskFetched } = useQuery({
        ...taskQueries.detail(selectedId),
        enabled: shouldResolveAsTask,
    });

    const fallbackInstanceId = taskById?.instance_id;
    const { data: fallbackInstance, isLoading: fallbackInstanceLoading } = useQuery({
        ...instanceQueries.byId(fallbackInstanceId),
        enabled: shouldResolveAsTask && !!fallbackInstanceId,
    });

    const selectedInstance = instance ?? fallbackInstance;
    const instanceIdForTasks = instance ? selectedId : fallbackInstanceId;
    const { data: appTasks = [], isLoading: appTasksLoading } = useQuery(
        taskQueries.byInstanceId.appTasks(instanceIdForTasks)
    );

    const isResolvingSelection = instanceLoading || (shouldResolveAsTask && (taskLoading || fallbackInstanceLoading));
    const isLoading = isResolvingSelection || (!!instanceIdForTasks && appTasksLoading);
    const selectionMissing =
        !isResolvingSelection &&
        !!selectedItem &&
        !selectedInstance &&
        (!shouldResolveAsTask || taskFetched);

    useEffect(() => {
        if (selectionMissing) {
            onCloseSidePanel();
        }
    }, [onCloseSidePanel, selectionMissing]);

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
                                if (!instanceIdForTasks) return;
                                onCloseSidePanel();
                                navigate(
                                    `/projects/${projectId}/processing/processes/${instanceIdForTasks}/playground`
                                );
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
            {isLoading ? null : appTasks.length === 0 ? (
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
                    {appTasks.map((appTask, index) => (
                        <SidePanelTask key={appTask?._id || index} isSelected={false} appTask={appTask} />
                    ))}
                </Stepper>
            )}
        </Box>
    );
}

const Memoized = memo(SidePanelContents);
export default Memoized;
