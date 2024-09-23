import { EDatasetStatus } from '@/components/TaskDataArchiveStatus';
import { ITaskInput } from '@/models/Instance.model';
import { Card, CardBody } from '@chakra-ui/react';
import PlaygroundDatasetDisplay from './PlaygroundDatasetDisplay';
import { useGetTaskDataForTaskInput } from '../store/Playground.store';

function FlowchartSideMenuAppInput({ taskInput }: { taskInput: ITaskInput }) {
    const taskDataForTaskInput = useGetTaskDataForTaskInput(taskInput);
    const subject = taskInput?.meta?.subject as string | undefined;
    const session = taskInput?.meta?.session as string | undefined;

    // we have an input but there is no associated task data. This means that the associated task data has been removed (most likely unstaged)
    if (taskDataForTaskInput.length === 0) {
        return (
            <Card p="0" m="1px" mb="2">
                <CardBody py="1" px="4">
                    <PlaygroundDatasetDisplay
                        subject={subject}
                        session={session}
                        datatypeId={taskInput.datatype}
                        datasetId={taskInput.dataset_id}
                        tags={taskInput.tags}
                        datatypeTags={taskInput.datatype_tags}
                        dataStatus={EDatasetStatus.REMOVED}
                    />
                </CardBody>
            </Card>
        );
    }

    return (
        <Card p="0" m="1px" mb="2">
            <CardBody py="1" px="4">
                {taskDataForTaskInput.map((taskData) => (
                    <PlaygroundDatasetDisplay
                        key={taskData.taskDataIdentifier}
                        subject={subject}
                        session={session}
                        taskId={taskData.taskId}
                        datatypeTags={taskData.datatypeTags || []}
                        datatypeId={taskData.datatypeId}
                        datasetId={taskData.datasetId}
                        tags={taskData.tags}
                    />
                ))}
            </CardBody>
        </Card>
    );
}

export default FlowchartSideMenuAppInput;
