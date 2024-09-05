import { ITaskInput } from '@/models/Instance.model';
import { Card, CardBody, Text } from '@chakra-ui/react';
import { useGetTaskDataForTaskInputOrOutput } from '../store/Playground.store';
import AutocompleteSelectPlaygroundDatasetDisplay from './AutocompleteSelectPlaygroundDatasetDisplay';

// TODO: having issues figuring out how to show all of the different data types. This is due to the fact that sometimes the datatype taskId comes from the task that produced the data,
// and sometimes it comes from validators...need to figure out how to make this behavior consistent

function FlowchartSideMenuAppInput({ taskId, taskInput }: { taskId: string; taskInput: ITaskInput }) {
    const taskDataForTaskInput = useGetTaskDataForTaskInputOrOutput(taskId, taskInput);
    const subject = taskInput?.meta?.subject as string | undefined;
    const session = taskInput?.meta?.session as string | undefined;

    // data has been unstaged or removed
    if (taskDataForTaskInput.length === 0) {
        return <Text>cant find data!</Text>;
    }

    return (
        <Card p="0" m="1px" mb="2">
            <CardBody py="1" px="4">
                {taskDataForTaskInput.map((taskData) => (
                    <AutocompleteSelectPlaygroundDatasetDisplay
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
