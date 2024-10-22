import { ITaskOutput } from '@/models/Instance.model';
import { Card, CardBody, Text } from '@chakra-ui/react';
import FlowchartDatasetDisplay from './FlowchartDatasetDisplay';
import { useGetTaskDataForTaskOutput } from '@/components/Flowchart/store/Flowchart.store.getters';

function FlowchartSideMenuAppOutputs({ taskId, taskOutput }: { taskId: string; taskOutput: ITaskOutput }) {
    const taskDataForTaskOutput = useGetTaskDataForTaskOutput(taskId, taskOutput);
    const subject = taskOutput?.meta?.subject as string | undefined;
    const session = taskOutput?.meta?.session as string | undefined;

    return (
        <Card p="0" m="1px" mb="2">
            <CardBody py="1" px="4">
                {taskDataForTaskOutput.map((taskData) => (
                    <FlowchartDatasetDisplay
                        key={taskData.taskDataId}
                        {...taskData}
                        subject={subject || taskData.subject}
                        session={session || taskData.session}
                    />
                ))}
            </CardBody>
        </Card>
    );
}

export default FlowchartSideMenuAppOutputs;
