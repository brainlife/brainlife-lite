import ArchiveOutputButton from '@/components/ArchiveOutputButton';
import BaseConfigTable, { IConfigRow } from '@/components/BaseConfigTable/BaseConfigTable';
import DatasetModal from '@/components/DatasetModal/DatasetModal';
import useModalState from '@/components/DatasetModal/usModalState';
import DatatypeNext from '@/components/DatatypeNext';
import DownloadOutputButton from '@/components/DownloadOutputButton';
import OutputStatusIcon from '@/components/OutputStatusIcon';
import TaskStatus from '@/components/TaskStatus';
import VisualizeDatatypeButton from '@/components/VisualizeDatatypeButton';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { ETaskStatus, ITask, ITaskSecondaryArchiveConfig } from '@/models/Instance.model';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Button,
    CircularProgress,
    Typography,
} from '@mui/material';
import { ChevronDown, Download, Eye } from 'lucide-react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import DisplayValidatorResult from '../../../components/DisplayValidatorResult';
import useTasksForOutput from '../hooks/useTasksForOutput';

function SidePanelTaskResultOutput({
    output,
    secondaryTasks,
    appTask,
}: {
    output: Omit<ITaskSecondaryArchiveConfig['requests'][0]['output'], 'files'>;
    secondaryTasks: ITask[];
    appTask: ITask | undefined;
}) {
    const { data, isLoading: dataTypeIsLoading } = useGetDataTypeById(output.datatype);
    const { projectId } = useParams<{ projectId: string }>();
    const { open, isOpen, close } = useModalState();

    const {
        archiveTask,
        dataset,
        validatorTask,
        shouldArchive,
        isValidated,
        shouldValidate,
        isValidating,
        validationFailed,
        archiveFailed,
        isLoading,
    } = useTasksForOutput(appTask, output, secondaryTasks);

    const outputMetaRows: IConfigRow[] = useMemo(() => {
        return Object.entries(output?.meta || {}).map(([key, value]) => {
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
    }, [output?.meta]);

    if (dataTypeIsLoading || isLoading) {
        return (
            <Box
                sx={{
                    border: '1px solid lightgray',
                    padding: '0.4rem',
                    borderRadius: '4px',
                    textAlign: 'center',
                    marginBottom: '1rem',
                }}
            >
                <CircularProgress size={16} />
            </Box>
        );
    }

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
                    <DatatypeNext
                        name={data?.name || ''}
                        datatypeTags={output.datatype_tags || []}
                        annotations={output.tags || []}
                        size="md"
                        useShortName
                    />
                    <Box sx={{ marginRight: '4px', display: 'flex', alignItems: 'center' }}>
                        <OutputStatusIcon
                            datasetStatus={dataset?.status} // technically the archive task should always exist if the dataset exists, but we pass the dataset status just in case
                            runStatus={appTask?.status}
                            shouldArchive={shouldArchive}
                            shouldValidate={shouldValidate}
                            validateStatus={
                                validatorTask?.status === ETaskStatus.REMOVED && isValidated
                                    ? ETaskStatus.FINISHED
                                    : validatorTask?.status
                            }
                            archiveStatus={dataset ? ETaskStatus.FINISHED : archiveTask?.status}
                        />
                    </Box>
                </Box>
            </AccordionSummary>
            <AccordionDetails>
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'flex-start',
                            marginBottom: '1rem',
                        }}
                    >
                        {/* Either a dataset exists which we can then view, or it does not in which case we prompt the user to save */}
                        {dataset ? (
                            <>
                                <DatasetModal open={isOpen} onClose={close} datasetId={dataset?._id} />
                                <Button
                                    onClick={open}
                                    variant="outlined"
                                    disableElevation
                                    sx={{
                                        fontSize: '10px',
                                        padding: '2px 4px',
                                        flex: '1 1 0',
                                        maxWidth: '130px',
                                        marginRight: '4px',
                                    }}
                                >
                                    Open Dataset
                                </Button>
                            </>
                        ) : (
                            <span
                                style={{
                                    flex: '1 1 10px',
                                    maxWidth: '130px',
                                    marginRight: '4px',
                                    fontSize: '10px',
                                }}
                            >
                                <ArchiveOutputButton
                                    projectId={projectId}
                                    // technically validatorTask.config._outputs[0].id should === output.id, but this is
                                    // in the original brainlife so I'll do this just in case
                                    outputId={validatorTask ? validatorTask.config?._outputs?.[0]?.id : output.id}
                                    taskId={validatorTask ? validatorTask._id : appTask?._id}
                                    desc={validatorTask ? validatorTask.config?._outputs?.[0]?.desc : output.desc}
                                    variant="contained"
                                    disableElevation
                                    disabled={appTask?.status !== ETaskStatus.FINISHED}
                                    sx={{
                                        fontSize: '10px',
                                        padding: '2px 4px',
                                        width: '100%',
                                        height: '100%',
                                    }}
                                >
                                    Save
                                </ArchiveOutputButton>
                            </span>
                        )}
                        <DownloadOutputButton
                            variant="outlined"
                            disableElevation
                            sx={{
                                fontSize: '10px',
                                width: '100%',
                                padding: '2px 4px',
                                flex: '1 1 0',
                                maxWidth: '130px',
                                marginRight: '4px',
                            }}
                            taskId={appTask?._id}
                            disabled={appTask?.status !== ETaskStatus.FINISHED}
                            output={output}
                        >
                            <Download size={14} style={{ marginRight: '4px' }} />
                            Download
                        </DownloadOutputButton>
                        <VisualizeDatatypeButton
                            sx={{
                                fontSize: '10px',
                                width: '100%',
                                padding: '2px 4px',
                                flex: '1 1 0',
                                maxWidth: '130px',
                            }}
                            variant="outlined"
                            disabled={appTask?.status !== ETaskStatus.FINISHED}
                            disableElevation
                            runConfigs={{
                                task: appTask,
                                output: output,
                            }}
                        >
                            <Eye size={14} style={{ marginRight: '4px' }} />
                            Visualize
                            <ChevronDown size={14} style={{ marginLeft: '4px' }} />
                        </VisualizeDatatypeButton>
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
                        ) : isValidated ? (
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
                                        outputId={output.id}
                                        outputDatatype={output.datatype}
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
