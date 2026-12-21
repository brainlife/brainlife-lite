import { useAuth } from '@/app/AuthContext';
import DatatypeFetcher from './DatatypeFetcher';
import { ETaskStatus } from '@/domains/task/Task.model';
import { ITask } from '@/domains/instance/Instance.model';
import { getId } from '@/lib/mongoId';
import { Box, Stack, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useState } from 'react';
import SidePanelTaskActions from '@/composites/SidePanelTaskActions/SidePanelTaskActions';
import SidePanelTaskRun from '@/domains/taskRun/SidePanelTaskRun';

type SetupInputTaskView = 'datasets' | 'run';

function SidePanelTaskSetupInputTask({ task }: { task: ITask }) {
    const { auth, refreshJwt } = useAuth();
    const stagedOutputs = task.config?._outputs || [];
    const isStagerDone = task.status === ETaskStatus.FINISHED;
    const [view, setView] = useState<SetupInputTaskView>(isStagerDone ? 'datasets' : 'run');

    const [prevIsStagerDone, setPrevIsStagerDone] = useState(isStagerDone);
    if (prevIsStagerDone !== isStagerDone) {
        setPrevIsStagerDone(isStagerDone);
        setView(isStagerDone ? 'datasets' : 'run');
    }

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <ToggleButtonGroup
                exclusive
                fullWidth
                size="small"
                value={view}
                onChange={(_event, nextView: SetupInputTaskView | null) => {
                    if (nextView) setView(nextView);
                }}
                sx={{
                    mb: 1,
                    '& .MuiToggleButton-root': {
                        px: 1,
                        py: 0,
                        minHeight: 26,
                        typography: 'body2',
                        lineHeight: 1.2,
                        textTransform: 'none',
                    },
                }}
            >
                <ToggleButton value="datasets" disabled={!isStagerDone}>
                    Datasets
                </ToggleButton>
                <ToggleButton value="run">Run Logs and Configs</ToggleButton>
            </ToggleButtonGroup>
            {view === 'datasets' ? (
                <Stack spacing={1}>
                    {stagedOutputs.map((stagedOutput) => (
                        <Box
                            key={stagedOutput.id}
                            sx={{
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: 1,
                                borderTop: '4px solid',
                                borderTopColor: 'primary.light',
                                p: 1,
                            }}
                        >
                            <Box sx={{ mt: 0.5, mb: 1.5 }}>
                                <DatatypeFetcher
                                    size="md"
                                    datatypeId={getId(stagedOutput.datatype)}
                                    datatypeTags={stagedOutput.datatype_tags}
                                    annotations={stagedOutput.tags}
                                />
                            </Box>
                            <SidePanelTaskActions
                                datasetId={stagedOutput.dataset_id}
                                task={task}
                                output={stagedOutput}
                                userId={auth.payload.sub?.toString()}
                                token={auth.jwt}
                                refreshJwt={refreshJwt}
                            />
                        </Box>
                    ))}
                </Stack>
            ) : (
                <SidePanelTaskRun appTask={task} token={auth.jwt} />
            )}
        </Box>
    );
}

export default SidePanelTaskSetupInputTask;
