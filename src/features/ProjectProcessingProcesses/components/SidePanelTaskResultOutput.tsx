import { useAuth } from '@/app/AuthContext';
import BaseConfigTable, { IConfigRow } from '@/ui/BaseConfigTable/BaseConfigTable';
import Datatype from '@/domains/datatype/Datatype';
import DataStatusIcon from '@/composites/DataStatusIcon';
import TaskStatus from '@/domains/taskRun/TaskStatus';
import type { ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';
import { EDatasetStatus } from '@/domains/dataset/Dataset.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import { ITask } from '@/domains/instance/Instance.model';
import { Accordion, AccordionDetails, AccordionSummary, Box, CircularProgress, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import DisplayValidatorResult from '@/domains/task/DisplayValidatorResult';
import SidePanelTaskActions from '@/composites/SidePanelTaskActions/SidePanelTaskActions';

function SidePanelTaskResultOutput({
    dataNode,
    appTask,
    tasksById,
}: {
    dataNode: ProcessGraphDataNode;
    appTask: ITask;
    tasksById: Map<string, ITask>;
}) {
    const { auth, refreshJwt } = useAuth();
    const { projectId } = useParams<{ projectId: string }>();
    const validatorTask = dataNode.validatorTaskId ? tasksById.get(dataNode.validatorTaskId) : undefined;
    const archiveTask = dataNode.archiveTaskId ? tasksById.get(dataNode.archiveTaskId) : undefined;
    const isValidating = dataNode.validatorStatus === ETaskStatus.RUNNING;
    const isValidated = dataNode.validatorStatus === ETaskStatus.FINISHED;
    const validationFailed = dataNode.validatorStatus === ETaskStatus.FAILED;
    const archiveFailed =
        dataNode.archiveStatus === ETaskStatus.FAILED || dataNode.dataset?.status === EDatasetStatus.FAILED;

    const outputMetaRows: IConfigRow[] = useMemo(() => {
        return Object.entries(dataNode.output?.meta || {}).map(([key, value]) => {
            let parsedValue;
            if (Array.isArray(value)) {
                parsedValue = value.join(', ');
            } else if (typeof value === 'object') {
                parsedValue = JSON.stringify(value);
            } else {
                parsedValue = value;
            }

            return {
                key: key,
                value: parsedValue,
                default: parsedValue,
            };
        });
    }, [dataNode.output?.meta]);

    return (
        <Accordion
            sx={{
                minHeight: '0px',
                borderTop: '4px solid',
                borderTopColor: 'primary.light',
            }}
            disableGutters
            variant="outlined"
            defaultExpanded
        >
            <AccordionSummary
                sx={{ minHeight: '0px', paddingX: '8px' }}
                slotProps={{ content: { sx: { marginY: '8px' } } }}
                expandIcon={<ChevronDown />}
                component="div"
            >
                <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1, justifyContent: 'space-between' }}>
                    <Datatype
                        name={dataNode.datatype?.name || ''}
                        datatypeTags={dataNode.datatypeTags}
                        annotations={dataNode.annotations}
                        size="md"
                        useShortName
                    />
                    <Box sx={{ marginRight: '4px', display: 'flex', alignItems: 'center' }}>
                        <DataStatusIcon
                            datasetStatus={dataNode.dataset?.status}
                            runStatus={appTask.status}
                            shouldArchive={dataNode.shouldArchive}
                            shouldValidate={dataNode.shouldValidate}
                            validateStatus={dataNode.validatorStatus}
                            archiveStatus={dataNode.archiveStatus}
                        />
                    </Box>
                </Box>
            </AccordionSummary>
            <AccordionDetails>
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ marginBottom: '1rem' }}>
                        <SidePanelTaskActions
                            datasetId={dataNode.datasetId}
                            task={appTask}
                            output={dataNode.output}
                            userId={auth.payload.sub?.toString()}
                            token={auth.jwt}
                            refreshJwt={refreshJwt}
                            archive={{
                                projectId,
                                outputId: validatorTask ? validatorTask.config?._outputs?.[0]?.id : dataNode.output.id,
                                taskId: validatorTask ? validatorTask._id : appTask._id,
                                desc: validatorTask ? validatorTask.config?._outputs?.[0]?.desc : dataNode.output.desc,
                            }}
                        />
                    </Box>

                    {archiveFailed && archiveTask && (
                        <Box
                            sx={{
                                marginBottom: '1rem',
                                borderLeft: '4px solid',
                                borderColor: 'error.light',
                                paddingLeft: '8px',
                            }}
                        >
                            <Typography variant="caption" color="error" gutterBottom>
                                Storage failed:
                            </Typography>
                            <TaskStatus task={archiveTask} />
                        </Box>
                    )}
                    <Box>
                        {validationFailed && validatorTask ? (
                            <Box
                                sx={{
                                    marginBottom: '1rem',
                                    borderLeft: '4px solid',
                                    borderColor: 'error.light',
                                    paddingLeft: '8px',
                                }}
                            >
                                <Typography variant="caption" color="error" gutterBottom>
                                    Validation failed:
                                </Typography>
                                <TaskStatus task={validatorTask} />
                            </Box>
                        ) : isValidating ? (
                            <Box sx={{ margin: '12px 1rem', display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="info" variant="body2">
                                    Validating
                                </Typography>
                                <CircularProgress size={14} color="info" sx={{ marginRight: '4px' }} />
                            </Box>
                        ) : isValidated && validatorTask ? (
                            <Accordion
                                slotProps={{ transition: { unmountOnExit: true } }}
                                disableGutters
                                sx={{ minHeight: '0px', borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}
                                variant="outlined"
                            >
                                <AccordionSummary expandIcon={<ChevronDown />} sx={{ minHeight: '0px' }}>
                                    <Typography variant="body2">Validation</Typography>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <DisplayValidatorResult
                                        token={auth.jwt}
                                        outputId={dataNode.output.id}
                                        outputDatatype={dataNode.output.datatype}
                                        validatorTask={validatorTask}
                                    />
                                </AccordionDetails>
                            </Accordion>
                        ) : (
                            <></>
                        )}
                        <Accordion
                            disableGutters
                            slotProps={{ transition: { unmountOnExit: true } }}
                            sx={{
                                minHeight: '0px',
                                border: 'none',
                            }}
                            variant="outlined"
                        >
                            <AccordionSummary expandIcon={<ChevronDown />} sx={{ minHeight: '0px' }}>
                                <Typography variant="body2">Metadata</Typography>
                            </AccordionSummary>
                            <AccordionDetails sx={{ border: 'none' }}>
                                <BaseConfigTable configs={outputMetaRows} />
                            </AccordionDetails>
                        </Accordion>
                    </Box>
                </Box>
            </AccordionDetails>
        </Accordion>
    );
}

export default SidePanelTaskResultOutput;
