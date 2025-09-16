import { taskQueries } from '@/hooks/taskQueries';
import { IDataset } from '@/models/Dataset.model';
import { ETaskStatus } from '@/models/Instance.model';
import { isValidatorService } from '@/utils/Task.helpers';
import { Box, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { EDatasetStatus } from '../TaskDataArchiveStatusChakra';
import TaskStatus from '../TaskStatus';

function DatasetModalAlerts({ dataset }: { dataset: IDataset | undefined }) {
    const { data: archiveTask } = useQuery(taskQueries.detail(dataset?.archive_task_id));

    const validatorTaskId = useMemo(() => {
        if (isValidatorService(dataset?.prov?.task?.service || '')) {
            return dataset?.prov?.task?._id;
        } else {
            return '';
        }
    }, [dataset?.prov?.task]);

    const { data: validatorTask } = useQuery(taskQueries.detail(validatorTaskId));

    const taskStatus = useMemo(() => {
        // archive status does not show failed even if it results in the dataset failing to archive so we have to override the status manually here
        if (archiveTask?.status !== ETaskStatus.FINISHED) {
            return archiveTask?.status;
        } else if (dataset?.status === EDatasetStatus.FAILED) {
            return ETaskStatus.FAILED;
        } else if (dataset?.status === EDatasetStatus.STORING) {
            return ETaskStatus.RUNNING;
        } else {
            return archiveTask?.status;
        }
    }, [archiveTask?.status, dataset?.status]);

    return (
        <Box>
            {(archiveTask && taskStatus === ETaskStatus.FAILED) ||
                (dataset?.status === EDatasetStatus.FAILED && (
                    <Box
                        sx={{
                            margin: '4px 0',
                            borderLeft: '4px solid',
                            borderColor: 'error.light',
                            paddingLeft: '8px',
                        }}
                    >
                        <Typography variant="body2" color="error">
                            Failed to store this dataset
                        </Typography>
                        <TaskStatus
                            task={{
                                ...archiveTask,
                                status: taskStatus,
                            }}
                        />
                    </Box>
                ))}
            {validatorTask && validatorTask.status === ETaskStatus.FAILED && (
                <Box
                    sx={{
                        margin: '4px 0',
                        borderLeft: '4px solid',
                        borderColor: 'error.light',
                        paddingLeft: '8px',
                    }}
                >
                    <Typography variant="body2" color="error">
                        Validation Failed
                    </Typography>
                    <TaskStatus task={validatorTask} />
                </Box>
            )}
        </Box>
    );
}

export default DatasetModalAlerts;
