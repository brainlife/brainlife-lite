import DatasetStatusIcon from '@/components/DatasetStatusIcon';
import Datatype from '@/components/Datatype';
import { EDatasetStatus } from '@/components/TaskDataArchiveStatus';
import useGetDatasetsForProject from '@/hooks/useGetDatasetForProject';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { ETaskStatus, ITask, ITaskSecondaryArchiveConfig } from '@/models/Instance.model';
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Typography } from '@mui/material';
import { ChevronDown, Download, Eye } from 'lucide-react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import useCategorizedSecondaryTasks from '../hooks/useCategorizeSecondaryTasks';

const taskStatusToDatasetStatus = (taskStatus: ETaskStatus | undefined) => {
    switch (taskStatus) {
        case ETaskStatus.OK:
        case ETaskStatus.FINISHED:
            return EDatasetStatus.STORED;
        case ETaskStatus.FAILED:
            return EDatasetStatus.FAILED;
        case ETaskStatus.RUNNING:
        case ETaskStatus.RUNNING_SYNC:
            return EDatasetStatus.RUNNING;
        case ETaskStatus.STOPPED:
        case ETaskStatus.STOP_REQUESTED:
        case ETaskStatus.REMOVED:
        case ETaskStatus.REMOVE_REQUESTED:
            return EDatasetStatus.REMOVED;
        case ETaskStatus.WAITING:
        case ETaskStatus.REQUESTED:
            return EDatasetStatus.WAITING;
        case ETaskStatus.EMPTY:
        case ETaskStatus.UNKNOWN:
        default:
            return EDatasetStatus.UNKNOWN;
    }
};

function SidePanelTaskResult({
    output,
    secondaryTasks,
    appTask,
}: {
    output: Omit<ITaskSecondaryArchiveConfig['requests'][0]['output'], 'files'>;
    secondaryTasks: ITask[];
    appTask: ITask;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading: dataTypeIsLoading, isError: dataTypeIsError } = useGetDataTypeById(output.datatype);
    const {
        data: projectDatasets,
        isLoading: getProjectDatasetsIsLoading,
        isError: getProjectDatasetsIsError,
    } = useGetDatasetsForProject(projectId, appTask.config?._rule?.subject ?? undefined);

    const { archiveTasks, secondaryArchiveTasks, validatorTasks } = useCategorizedSecondaryTasks(
        appTask,
        secondaryTasks
    );

    const datasetArchiveStatus = useMemo(() => {
        const foundArchived = projectDatasets?.datasets.find((dataset) => {
            if (dataset.removed) return false;
            if (!dataset.prov) return false;
            if (dataset.prov.task_id !== appTask._id && dataset.prov.task?.follow_task_id !== appTask._id) return false;
            if (dataset.prov.output_id !== output.id) return false;
            return true;
        });
        const foundDirectChildArchiveTask = archiveTasks.find(
            (archiveTask) =>
                archiveTask.deps_config &&
                archiveTask.deps_config[0].task === appTask._id &&
                archiveTask.deps_config[0].subdirs?.includes(output.id || '')
        );
        const foundValidatorTask = validatorTasks.find(
            (validatorTask) => validatorTask.config?._outputs && validatorTask.config._outputs[0].id === output.id
        );

        if (foundArchived) {
            return EDatasetStatus.STORED;
        } else if (foundDirectChildArchiveTask) {
            // does the original app task have any archive tasks? If so, find the archive task for this output.
            return taskStatusToDatasetStatus(foundDirectChildArchiveTask.status);
        } else if (foundValidatorTask) {
            // does the original app task have any validator tasks? if so, does it have any associated archive tasks?
            const foundArchiveTask = archiveTasks.find(
                (archiveTask) => archiveTask.deps_config && archiveTask.deps_config[0].task === foundValidatorTask._id
            );

            if (foundArchiveTask) {
                return taskStatusToDatasetStatus(foundArchiveTask.status);
            } else {
                return taskStatusToDatasetStatus(foundValidatorTask.status);
            }
        } else {
            // the data is probably temporarily stored if the task that generated it still exists
            if (appTask.status === ETaskStatus.FAILED) {
                return EDatasetStatus.FAILED;
            } else {
                return EDatasetStatus.TEMPORARILY_STORED;
            }
        }
    }, [appTask._id, appTask.status, archiveTasks, output.id, projectDatasets?.datasets, validatorTasks]);

    return (
        <Accordion sx={{ minHeight: '0px' }} disableGutters variant="outlined">
            <AccordionSummary
                sx={{ minHeight: '0px', paddingX: '8px' }}
                slotProps={{ content: { sx: { marginY: '8px' } } }}
                expandIcon={<ChevronDown />}
                component="div"
            >
                <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
                    <Box sx={{ marginRight: '4px', display: 'flex', alignItems: 'center' }}>
                        <DatasetStatusIcon status={datasetArchiveStatus} />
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
                                justifyContent: 'space-between',
                                marginTop: '0.3rem',
                                marginBottom: '0.5rem',
                            }}
                        >
                            <Button variant="outlined" sx={{ fontSize: '10px', padding: '2px 4px', width: '32%' }}>
                                Details
                            </Button>
                            <Button variant="outlined" sx={{ fontSize: '10px', padding: '2px 4px', width: '32%' }}>
                                <Download size={14} style={{ marginRight: '4px' }} />
                                Download
                            </Button>
                            <Button variant="outlined" sx={{ fontSize: '10px', padding: '2px 4px', width: '32%' }}>
                                <Eye size={14} style={{ marginRight: '4px' }} />
                                Visualize
                                <ChevronDown size={14} style={{ marginLeft: '4px' }} />
                            </Button>
                        </Box>
                    </Box>
                    <Box>
                        <Accordion
                            disableGutters
                            defaultExpanded
                            sx={{ minHeight: '0px', border: 'none' }}
                            variant="outlined"
                        >
                            <AccordionSummary expandIcon={<ChevronDown />} sx={{ minHeight: '0px' }}>
                                Validation
                            </AccordionSummary>
                            <AccordionDetails sx={{ border: 'none' }}>
                                {/* <SidePanelTaskResultValidator validatorTask={task} /> */}
                            </AccordionDetails>
                        </Accordion>
                        <Accordion
                            disableGutters
                            sx={{ minHeight: '0px', borderBottom: 'none', borderLeft: 'none', borderRight: 'none' }}
                            variant="outlined"
                        >
                            <AccordionSummary expandIcon={<ChevronDown />} sx={{ minHeight: '0px' }}>
                                Metadata
                            </AccordionSummary>
                            <AccordionDetails sx={{ border: 'none' }}>
                                <Box sx={{ bgcolor: 'lightgray', padding: '8px', borderRadius: '4px' }}>
                                    <Typography sx={{ fontSize: '12px', whiteSpace: 'pre', fontFamily: 'monospace' }}>
                                        {JSON.stringify(
                                            {
                                                subject: 'tutorial',
                                                RepetitionTime: 2.25,
                                                EchoTime: 0.00298,
                                                FlipAngle: 9,
                                            },
                                            null,
                                            4
                                        )}
                                    </Typography>
                                </Box>
                            </AccordionDetails>
                        </Accordion>
                    </Box>
                </Box>
            </AccordionDetails>
        </Accordion>
    );
}

export default SidePanelTaskResult;
