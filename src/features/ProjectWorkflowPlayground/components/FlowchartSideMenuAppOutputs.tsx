import { ITaskOutput } from '@/models/Instance.model';
import { Card, CardBody } from '@chakra-ui/react';
import { useGetTaskDataForTaskInputOrOutput } from '../store/Playground.store';
import AutocompleteSelectPlaygroundDatasetDisplay from './AutocompleteSelectPlaygroundDatasetDisplay';

function FlowchartSideMenuAppOutputs({ taskId, taskOutput }: { taskId: string; taskOutput: ITaskOutput }) {
    const taskDataForTaskOutput = useGetTaskDataForTaskInputOrOutput(taskId, taskOutput);
    const subject = taskOutput?.meta?.subject as string | undefined;
    const session = taskOutput?.meta?.session as string | undefined;
    return (
        <Card p="0" m="1px" mb="2">
            <CardBody py="1" px="4">
                {taskDataForTaskOutput.map((taskData) => (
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

export default FlowchartSideMenuAppOutputs;
