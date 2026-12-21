import { useAuth } from '@/app/AuthContext';
import BaseConfigTable, { IConfigRow } from '@/ui/BaseConfigTable/BaseConfigTable';
import Datatype from '@/domains/datatype/Datatype';
import DataStatusIcon from '@/composites/DataStatusIcon';
import DisplayValidatorResult from '@/domains/task/DisplayValidatorResult';
import TaskStatus from '@/domains/taskRun/TaskStatus';
import SidePanelTaskActions from '@/composites/SidePanelTaskActions/SidePanelTaskActions';
import SidePanelTaskRun from '@/domains/taskRun/SidePanelTaskRun';
import { ETaskStatus } from '@/domains/task/Task.model';
import { ITask } from '@/domains/instance/Instance.model';
import { formatSubjectSession } from '@/domains/dataset/Dataset.helpers';
import { isStagingTask } from '@/domains/task/Task.helpers';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    DialogContent,
    DialogTitle,
    Stack,
    Typography,
} from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import type { IProcessEditorDataNodeData } from '@/domains/instance/ProcessGraph.model';

function DenseAccordion({
    title,
    children,
    defaultExpanded = false,
}: {
    title: string;
    children: ReactNode;
    defaultExpanded?: boolean;
}) {
    return (
        <Accordion
            disableGutters
            variant="outlined"
            defaultExpanded={defaultExpanded}
            slotProps={{ transition: { unmountOnExit: true } }}
            sx={{ minHeight: 0, '&:before': { display: 'none' } }}
        >
            <AccordionSummary
                expandIcon={<ChevronDown size={14} />}
                sx={{
                    minHeight: 32,
                    px: 1.5,
                    py: 0,
                    '& .MuiAccordionSummary-content': { my: 0.5 },
                }}
            >
                <Typography variant="caption" color="text.secondary">
                    {title}
                </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ px: 1.5, py: 1 }}>{children}</AccordionDetails>
        </Accordion>
    );
}

function SecondaryTaskAccordion({
    title,
    task,
    children,
    defaultExpanded = false,
}: {
    title: string;
    task: ITask;
    children?: ReactNode;
    defaultExpanded?: boolean;
}) {
    return (
        <DenseAccordion title={title} defaultExpanded={defaultExpanded}>
            <Stack spacing={1}>
                <TaskStatus task={task} />
                {children}
            </Stack>
        </DenseAccordion>
    );
}

function ProcessEditorNodeModalData({
    data,
    tasksById,
}: {
    data: IProcessEditorDataNodeData;
    tasksById: Map<string, ITask>;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { auth, refreshJwt } = useAuth();
    const producerTask = tasksById.get(data.producerTaskId);
    const validatorTask = data.validatorTaskId ? tasksById.get(data.validatorTaskId) : undefined;
    const archiveTask = data.archiveTaskId ? tasksById.get(data.archiveTaskId) : undefined;
    const secondaryArchiveTask = data.secondaryArchiveTaskId ? tasksById.get(data.secondaryArchiveTaskId) : undefined;
    const isInputOrStaging = data.role === 'input' || data.role === 'staging';
    const producerStatusFinished = data.producerStatus === ETaskStatus.FINISHED;
    const subjectSession = formatSubjectSession(data.subject, data.session);
    const metaRows = useMemo((): IConfigRow[] => {
        return Object.entries(data.output?.meta || {}).map(([key, value]) => {
            let parsedValue;
            if (Array.isArray(value)) {
                parsedValue = value.join(', ');
            } else if (typeof value === 'object') {
                parsedValue = JSON.stringify(value);
            } else {
                parsedValue = value;
            }

            return {
                key,
                value: parsedValue,
                default: parsedValue,
            };
        });
    }, [data.output]);

    return (
        <>
            <DialogTitle sx={{ pr: 6 }}>
                <Stack spacing={0.5}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                        <DataStatusIcon
                            datasetStatus={data.dataset?.status}
                            runStatus={data.producerStatus}
                            shouldArchive={data.shouldArchive}
                            shouldValidate={data.shouldValidate}
                            validateStatus={data.validatorStatus}
                            archiveStatus={data.archiveStatus}
                        />
                        <Box sx={{ pl: 1 }}>
                            <Datatype
                                name={data.datatype?.name || 'Data'}
                                datatypeTags={data.datatypeTags}
                                annotations={data.annotations}
                                size="md"
                                useShortName
                                supportsGroupAnalysis={data.datatype?.groupAnalysis || false}
                                supportsValidation={!!data.datatype?.validator}
                            />
                            {(subjectSession || data.role) && (
                                <Typography variant="body2" color="text.secondary">
                                    {subjectSession ? `${subjectSession}` : ''}
                                </Typography>
                            )}
                        </Box>
                    </Stack>
                </Stack>
            </DialogTitle>
            <DialogContent dividers>
                {!producerTask ? (
                    <Typography color="error">Could not find the task that produced this data</Typography>
                ) : isInputOrStaging ? (
                    <Stack spacing={2}>
                        <SidePanelTaskActions
                            datasetId={data.datasetId}
                            task={producerTask}
                            output={data.output}
                            userId={auth.payload.sub?.toString()}
                            token={auth.jwt}
                            refreshJwt={refreshJwt}
                        />
                        {isStagingTask(producerTask) && <SidePanelTaskRun appTask={producerTask} token={auth.jwt} />}
                    </Stack>
                ) : (
                    <Stack>
                        <Box sx={{ mb: 2 }}>
                            {producerStatusFinished ? (
                                <SidePanelTaskActions
                                    datasetId={data.datasetId}
                                    task={producerTask}
                                    output={data.output}
                                    userId={auth.payload.sub?.toString()}
                                    token={auth.jwt}
                                    refreshJwt={refreshJwt}
                                    archive={{
                                        projectId,
                                        outputId: validatorTask
                                            ? validatorTask.config?._outputs?.[0]?.id
                                            : data.output.id,
                                        taskId: validatorTask ? validatorTask._id : producerTask._id,
                                        desc: validatorTask
                                            ? validatorTask.config?._outputs?.[0]?.desc
                                            : data.output.desc,
                                    }}
                                />
                            ) : (
                                <Typography variant="body2" color="warning.dark">
                                    This output has not been produced yet.
                                </Typography>
                            )}
                        </Box>

                        <Box>
                            {validatorTask && (
                                <SecondaryTaskAccordion title="Validation" task={validatorTask} defaultExpanded={true}>
                                    <DisplayValidatorResult
                                        token={auth.jwt}
                                        outputId={data.output.id}
                                        outputDatatype={data.output.datatype}
                                        validatorTask={validatorTask}
                                    />
                                </SecondaryTaskAccordion>
                            )}
                            <DenseAccordion title="Metadata">
                                {metaRows.length === 0 ? (
                                    <Typography variant="caption" color="text.secondary">
                                        No metadata
                                    </Typography>
                                ) : (
                                    <BaseConfigTable configs={metaRows} />
                                )}
                            </DenseAccordion>
                            {archiveTask && <SecondaryTaskAccordion title="Archive Status" task={archiveTask} />}
                            {secondaryArchiveTask && (
                                <SecondaryTaskAccordion title="Secondary archive" task={secondaryArchiveTask} />
                            )}
                        </Box>
                    </Stack>
                )}
            </DialogContent>
        </>
    );
}

export default ProcessEditorNodeModalData;
