import { ITaskInput } from '@/models/Instance.model';
import { Card, CardBody, Text } from '@chakra-ui/react';
import { useGetTaskDataForTaskInputOrOutput } from '../store/Playground.store';
import AutocompleteSelectPlaygroundDatasetDisplay from './AutocompleteSelectPlaygroundDatasetDisplay';
import { EDatasetStatus } from '@/components/TaskDataArchiveStatus';

function FlowchartSideMenuAppInput({ taskId, taskInput }: { taskId: string; taskInput: ITaskInput }) {
    const taskDataForTaskInput = useGetTaskDataForTaskInputOrOutput(taskId, taskInput);
    const subject = taskInput?.meta?.subject as string | undefined;
    const session = taskInput?.meta?.session as string | undefined;

    console.log({ taskInput, taskDataForTaskInput });

    // data has been unstaged or removed
    if (taskDataForTaskInput.length === 0) {
        <Card p="0" m="1px" mb="2">
            <CardBody py="1" px="4">
                <AutocompleteSelectPlaygroundDatasetDisplay
                    subject={subject}
                    session={session}
                    datatypeId={taskInput.datatype}
                    datasetId={taskInput.dataset_id}
                    tags={taskInput.tags}
                    datatypeTags={taskInput.datatype_tags}
                    dataStatus={EDatasetStatus.REMOVED}
                />
                ;
            </CardBody>
        </Card>;
    }

    return (
        <Card p="0" m="1px" mb="2">
            <CardBody py="1" px="4">
                {taskDataForTaskInput.map((taskData) => (
                    <AutocompleteSelectPlaygroundDatasetDisplay
                        key={taskData.taskDataIdentifier}
                        subject={subject}
                        session={session}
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
