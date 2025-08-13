import ArchiveOutputButton from '@/components/ArchiveOutputButton';
import BaseConfigTable, { IConfigRow } from '@/components/BaseConfigTable/BaseConfigTable';
import Datatype from '@/components/Datatype';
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
    Tooltip,
    Typography,
} from '@mui/material';
import { ChevronDown, Download, Eye } from 'lucide-react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import useTasksForOutput from '../hooks/useTasksForOutput';
import SidePanelTaskResultValidator from './SidePanelTaskResultValidator';

function SidePanelTaskResultOutput({
    output,
    secondaryTasks,
    appTask,
}: {
    output: Omit<ITaskSecondaryArchiveConfig['requests'][0]['output'], 'files'>;
    secondaryTasks: ITask[];
    appTask: ITask;
}) {
    const { data, isLoading: dataTypeIsLoading } = useGetDataTypeById(output.datatype);
    const { projectId } = useParams<{ projectId: string }>();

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
        secondaryArchiveTask,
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

    if (dataTypeIsLoading) {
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
            slotProps={{ transition: { unmountOnExit: true } }}
            sx={{ minHeight: '0px' }}
            disableGutters
            variant="outlined"
        >
            <AccordionSummary
                sx={{ minHeight: '0px', paddingX: '8px' }}
                slotProps={{ content: { sx: { marginY: '8px' } } }}
                expandIcon={<ChevronDown />}
                component="div"
            >
                <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
                    <Box sx={{ marginRight: '4px', display: 'flex', alignItems: 'center' }}>
                        {/* Note: there is no guarantee that the archive task will be retrieved exists EVEN IF it exists as we limit the number of requests to 
                            1000. As a result, we should assume that the dataset status is the ultimate source of truth and overrides the archive task status
                            TODO: come up with a better solution (maybe query the archive task from the DB directly?)
                        */}
                        <OutputStatusIcon
                            datasetStatus={dataset?.status}
                            shouldArchive={shouldArchive}
                            shouldValidate={shouldValidate}
                            validateStatus={validatorTask?.status}
                            archiveStatus={dataset ? ETaskStatus.FINISHED : archiveTask?.status}
                        />
                    </Box>
                    <Datatype
                        name={data?.name || ''}
                        datatypeTags={output.datatype_tags || []}
                        displayMode="single-line-ellipses"
                        annotations={output.tags || []}
                        useShortName
                    />
                </Box>
            </AccordionSummary>
            <AccordionDetails>
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ marginBottom: '1rem' }}>
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'flex-start',
                            }}
                        >
                            {/* Either a dataset exists which we can then view, or it does not in which case we prompt the user to save */}
                            {dataset ? (
                                <Tooltip title="Open details page for this output data" placement="top">
                                    <Button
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
                                        Details
                                    </Button>
                                </Tooltip>
                            ) : (
                                <Tooltip title="Click to save this output data to the project" placement="top">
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
                                            outputId={
                                                validatorTask ? validatorTask.config?._outputs?.[0]?.id : output.id
                                            }
                                            taskId={validatorTask ? validatorTask._id : appTask._id}
                                            desc={
                                                validatorTask ? validatorTask.config?._outputs?.[0]?.desc : output.desc
                                            }
                                            variant="contained"
                                            disableElevation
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
                                </Tooltip>
                            )}
                            <Tooltip title="Download this output data to your browser" placement="top">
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
                                    taskId={appTask._id}
                                    output={output}
                                >
                                    <Download size={14} style={{ marginRight: '4px' }} />
                                    Download
                                </DownloadOutputButton>
                            </Tooltip>
                            <Tooltip title="View this output data using a supported visualizer" placement="top">
                                <VisualizeDatatypeButton
                                    sx={{
                                        fontSize: '10px',
                                        width: '100%',
                                        padding: '2px 4px',
                                        flex: '1 1 0',
                                        maxWidth: '130px',
                                    }}
                                    variant="outlined"
                                    disableElevation
                                    runConfigs={{
                                        appTask: appTask,
                                        output: output,
                                    }}
                                >
                                    <Eye size={14} style={{ marginRight: '4px' }} />
                                    Visualize
                                    <ChevronDown size={14} style={{ marginLeft: '4px' }} />
                                </VisualizeDatatypeButton>
                            </Tooltip>
                        </Box>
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
                            <Accordion disableGutters sx={{ minHeight: '0px', border: 'none' }} variant="outlined">
                                <AccordionSummary expandIcon={<ChevronDown />} sx={{ minHeight: '0px' }}>
                                    <Typography variant="body2">Validation</Typography>
                                </AccordionSummary>
                                <AccordionDetails sx={{ border: 'none' }}>
                                    <SidePanelTaskResultValidator
                                        output={output}
                                        validatorTask={validatorTask}
                                        secondaryArchiveTask={secondaryArchiveTask}
                                    />
                                </AccordionDetails>
                            </Accordion>
                        ) : (
                            <></>
                        )}
                        <Accordion
                            disableGutters
                            sx={{ minHeight: '0px', borderBottom: 'none', borderLeft: 'none', borderRight: 'none' }}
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
