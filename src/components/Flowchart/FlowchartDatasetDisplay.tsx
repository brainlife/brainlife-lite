import DatatypeChakra from '@/components/DatatypeChakra';
import TaskDataArchiveStatus, { EDatasetStatus } from '@/components/TaskDataArchiveStatus';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { ETaskStatus } from '@/models/Instance.model';
import { CloseIcon } from '@chakra-ui/icons';
import { Badge, Box, IconButton, Skeleton, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { ITaskData } from '../../features/ProjectProcessingPlayground/ProjectProcessingPlayground.types';
import { isSecondaryTaskServiceName } from '@/utils/Task.helpers';
import {
    useGetProjectDatasetByDatasetId,
    useGetStoreTaskByTaskId,
} from '@/components/Flowchart/store/Flowchart.store.getters';

function FlowchartDatasetDisplay({
    datatypeId,
    tags = [],
    subject = '',
    session = '',
    datatypeTags = [],
    datasetId = '',
    dtvTaskId = '',
    taskId = '',
    dtaTaskId = '',
    showDatatype = true,
    taskDataId = '',
    overrideDisplayedStatus = undefined,
    onDelete,
}: Omit<ITaskData, 'taskDataId' | 'desc' | 'datatype' | 'secondaryTaskId'> & {
    taskDataId?: string; // we make this optional as we only need it if onDelete is provided
    overrideDisplayedStatus?: EDatasetStatus;
    showDatatype?: boolean;
    onDelete?: (id: string) => void;
}) {
    const { data, isLoading } = useGetDataTypeById(datatypeId);
    const dataset = useGetProjectDatasetByDatasetId(datasetId);
    const task = useGetStoreTaskByTaskId(taskId);
    const dtvTask = useGetStoreTaskByTaskId(dtvTaskId);
    const dtaTask = useGetStoreTaskByTaskId(dtaTaskId);

    const displayedStatus = useMemo(() => {
        if (overrideDisplayedStatus) {
            return overrideDisplayedStatus;
        }

        // this defines the hierarchy that we care about in terms of status important: dta > dtv > task
        // tHe existence of a dta task implies dtv success, the existence of a dtv task implies task success
        let taskToCompare;
        if (task?.status === ETaskStatus.RUNNING) {
            taskToCompare = task;
        } else if (dtvTask?.status === ETaskStatus.RUNNING) {
            taskToCompare = dtvTask;
        } else if (dtaTask?.status === ETaskStatus.RUNNING) {
            taskToCompare = dtaTask;
        } else {
            taskToCompare = dtaTask || dtvTask || task;
        }
        const taskIsSecondary = isSecondaryTaskServiceName(taskToCompare?.service || '');

        switch (taskToCompare?.status) {
            case ETaskStatus.RUNNING:
            case ETaskStatus.RUNNING_SYNC:
                return EDatasetStatus.RUNNING;
            case ETaskStatus.WAITING:
            case ETaskStatus.REQUESTED:
                return EDatasetStatus.WAITING;
            case ETaskStatus.FAILED:
                if (taskIsSecondary && task?.status !== ETaskStatus.FAILED) {
                    // if the task is secondary and the primary task did not fail, we know the app ran and was successful but data was not correctly stored for whatever reason.
                    // However, the data may or may not have a datasetId already.
                    // Apparently it is possible for an app to fail, but still spawn a secondary task.
                    return EDatasetStatus.FAILED_BUT_APP_SUCCEEDED;
                }
                // if the task is not secondary, then we know the data was correctly stored
                return datasetId ? EDatasetStatus.FAILED_BUT_STORED : EDatasetStatus.FAILED;
            case ETaskStatus.FINISHED:
            default:
                if (dataset?.status && dataset.status === EDatasetStatus.FAILED) {
                    return EDatasetStatus.FAILED_BUT_APP_SUCCEEDED;
                }
                return dataset?.status;
        }
    }, [overrideDisplayedStatus, dtaTask, dtvTask, task, datasetId, dataset?.status]);

    if (isLoading) {
        return <Skeleton mb="2" w="100%" h="60px" />;
    }

    const source = dataset?.prov?.task?.name || task?.name;

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" py="2">
                <Box>
                    <Box display="flex" alignItems="center">
                        <TaskDataArchiveStatus datasetStatus={displayedStatus} />
                        {subject && (
                            <Text fontSize="sm" whiteSpace="nowrap">
                                SUBJECT <b>{subject}</b>
                            </Text>
                        )}
                        {session && (
                            <Text fontSize="sm" ml="1" whiteSpace="nowrap">
                                / SESSION <b>{session}</b>
                            </Text>
                        )}
                        {source && (
                            <Text ml="4" fontSize="xs" color="muted">
                                Source: {source}
                            </Text>
                        )}
                    </Box>
                    <Box>
                        {showDatatype && (
                            <DatatypeChakra
                                size="sm"
                                name={data?.name || ''}
                                supportsJupyterNotebook={data?.groupAnalysis || false}
                                datatypeTags={dataset?.datatype_tags || datatypeTags || []}
                            />
                        )}
                    </Box>
                    {tags.length > 0 && (
                        <Box display="flex" flexWrap="wrap" mt="2">
                            {tags.map((tag) => (
                                <Badge mr="1" mb="1" size="xs" key={tag} color="gray">
                                    {tag}
                                </Badge>
                            ))}
                        </Box>
                    )}
                </Box>
                {taskDataId && onDelete && (
                    <Box ml="4">
                        <IconButton
                            onClick={() => onDelete(taskDataId)}
                            colorScheme="red"
                            size="xs"
                            aria-label="delete"
                            icon={<CloseIcon />}
                        />
                    </Box>
                )}
            </Box>
            {/* <Box>Future validation here</Box> */}
        </Box>
    );
}

export default FlowchartDatasetDisplay;
