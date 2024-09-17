import { ITaskOutput } from '@/models/Instance.model';
import { Card, CardBody } from '@chakra-ui/react';
import PlaygroundDatasetDisplay from './AutocompleteSelectPlaygroundDatasetDisplay';
import { useGetTaskDataForTaskOutput } from '../store/Playground.store';

function FlowchartSideMenuAppOutputs({ taskId, taskOutput }: { taskId: string; taskOutput: ITaskOutput }) {
    const taskDataForTaskOutput = useGetTaskDataForTaskOutput(taskId, taskOutput);
    const subject = taskOutput?.meta?.subject as string | undefined;
    const session = taskOutput?.meta?.session as string | undefined;

    return (
        <Card p="0" m="1px" mb="2">
            <CardBody py="1" px="4">
                {taskDataForTaskOutput.map((taskData) => (
                    <PlaygroundDatasetDisplay
                        key={taskData.taskDataIdentifier}
                        subject={subject}
                        session={session}
                        datatypeId={taskData.datatypeId}
                        taskId={taskData.taskId}
                        datasetId={taskData.datasetId}
                        datatypeTags={taskData.datatypeTags || []}
                        tags={taskData.tags}
                    />
                ))}
            </CardBody>
        </Card>
    );
}

export default FlowchartSideMenuAppOutputs;
