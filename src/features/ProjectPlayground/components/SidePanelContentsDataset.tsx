import Datatype from '@/components/Datatype';
import SidePanelTaskResultOutput from '@/features/ProjectProcessingProcesses/components/SidePanelTaskResultOutput';
import SidePanelTaskSetup from '@/features/ProjectProcessingProcesses/components/SidePanelTaskSetup';
import { taskQueries } from '@/hooks/taskQueries';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import useGetTasks from '@/hooks/useGetTasks';
import { EBrainlifeServiceName, ITaskInput, ITaskOutput } from '@/models/Instance.model';
import { Box, IconButton, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { XIcon } from 'lucide-react';
import { useMemo } from 'react';
import usePlaygroundSidePanelState from '../hooks/usePlaygroundSidePanelState';

function SidePanelContentsDataset({
    inputOrOutputId,
    appTaskOrStagingTaskId,
}: {
    inputOrOutputId: string | undefined;
    appTaskOrStagingTaskId: string | undefined;
}) {
    const { data: appTaskOrStagingTask, isLoading, isError } = useQuery(taskQueries.detail(appTaskOrStagingTaskId));
    const { close } = usePlaygroundSidePanelState();

    const { data: secondaryTasks, isLoading: getSecondaryTasksIsLoading } = useQuery(
        taskQueries.list.secondaryForAppTask(appTaskOrStagingTask?.instance_id, appTaskOrStagingTaskId)
    );

    // the purpose of this is for when we have an output task and need to find the original inputTask
    const { data: inputTasks, isLoading: getInputTasksIsLoading } = useGetTasks({
        find: {
            _id: { $in: (appTaskOrStagingTask?.config?._inputs ?? []).map((input) => input?.task_id ?? '') },
        },
    });

    const { isOutput, taskInputOrOutput } = useMemo(() => {
        let found: ITaskInput | ITaskOutput | undefined = appTaskOrStagingTask?.config?._inputs?.find(
            (input) => input.id === inputOrOutputId
        );
        if (found) return { isOutput: false, taskInputOrOutput: found };
        found = appTaskOrStagingTask?.config?._outputs?.find((output) => output.id === inputOrOutputId);
        // technically staged tasks only have outputs so isOutput = true, but we will fake this so that we can
        // show the SidePanelTaskSetup component below for staged tasks
        if (appTaskOrStagingTask?.service === EBrainlifeServiceName.BRAINLIFEAPPSTAGE && found) {
            return { isOutput: false, taskInputOrOutput: found };
        } else if (found) {
            return { isOutput: true, taskInputOrOutput: found };
        }

        return { isOutput: false, taskInputOrOutput: undefined };
    }, [appTaskOrStagingTask, inputOrOutputId]);

    const { data: datatype, isLoading: getDatatypeIsLoading } = useGetDataTypeById(taskInputOrOutput?.datatype ?? '');

    const subjectSessions = useMemo(() => {
        const subSesList: { subject: string; session: string | undefined }[] = [];

        if (appTaskOrStagingTask?.service === EBrainlifeServiceName.BRAINLIFEAPPSTAGE) {
            const foundOutput = appTaskOrStagingTask?.config?._outputs?.find((output) => {
                return output.id === inputOrOutputId;
            });
            if (foundOutput) {
                subSesList.push({
                    subject: foundOutput?.meta?.subject as string,
                    session: foundOutput?.meta?.session as string | undefined,
                });
            }
        } else {
            appTaskOrStagingTask?.config?._inputs?.forEach((input) => {
                const sub = input?.meta?.subject;
                const ses = input?.meta?.session;
                if (sub) {
                    subSesList.push({ subject: sub as string, session: ses as string | undefined });
                }
            });
        }
        return subSesList;
    }, [appTaskOrStagingTask, inputOrOutputId]);

    if (isLoading || getSecondaryTasksIsLoading || getInputTasksIsLoading || getDatatypeIsLoading) {
        return <Skeleton width="100%" height="100%" sx={{ transform: 'none', transformOrigin: '0 0' }} />;
    }

    if (isError || !appTaskOrStagingTask) {
        return (
            <Typography variant="body2" color="error" padding="1rem">
                There was an error
            </Typography>
        );
    }

    return (
        <Box sx={{ padding: '1rem', width: '100%', overflow: 'auto' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Datatype
                    name={datatype?.name || ''}
                    displayMode="multi-line"
                    useShortName
                    size="lg"
                    datatypeTags={taskInputOrOutput?.datatype_tags || []}
                    annotations={taskInputOrOutput?.tags || []}
                />

                <IconButton onClick={() => close()}>
                    <XIcon size={20} color="red" />
                </IconButton>
            </Box>
            <Box sx={{ marginY: '1rem' }}>
                {subjectSessions.map((subjectSession) => (
                    <Typography variant="body1" color="gray" key={subjectSession.subject}>
                        {subjectSession.subject}
                        {subjectSession.session ? `/${subjectSession.session}` : ''}
                    </Typography>
                ))}
            </Box>

            <Box>
                {isOutput ? (
                    <SidePanelTaskResultOutput
                        secondaryTasks={secondaryTasks ?? []}
                        output={taskInputOrOutput as ITaskOutput}
                        appTask={appTaskOrStagingTask}
                    />
                ) : (
                    <SidePanelTaskSetup
                        inputTasks={
                            appTaskOrStagingTask?.service === EBrainlifeServiceName.BRAINLIFEAPPSTAGE
                                ? [appTaskOrStagingTask]
                                : inputTasks ?? []
                        }
                        defaultExpanded={true}
                    />
                )}
            </Box>
        </Box>
    );
}

export default SidePanelContentsDataset;
