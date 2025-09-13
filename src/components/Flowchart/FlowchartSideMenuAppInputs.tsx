import { EDatasetStatus } from '@/components/TaskDataArchiveStatusChakra';
import { ITaskInput } from '@/models/Instance.model';
import { Card, CardBody } from '@chakra-ui/react';
import FlowchartDatasetDisplay from './FlowchartDatasetDisplay';
import { useGetTaskDataForTaskInput } from '@/components/Flowchart/store/Flowchart.store.getters';

function FlowchartSideMenuAppInputs({ taskInput }: { taskInput: ITaskInput }) {
    const taskDataForTaskInput = useGetTaskDataForTaskInput(taskInput);
    const subject = taskInput?.meta?.subject as string | undefined;
    const session = taskInput?.meta?.session as string | undefined;

    // we have an input but there is no associated task data. This means that the associated task data has been removed (most likely unstaged)
    if (taskDataForTaskInput.length === 0) {
        return (
            <Card p="0" m="1px" mb="2">
                <CardBody py="1" px="4">
                    <FlowchartDatasetDisplay
                        overrideDisplayedStatus={EDatasetStatus.UNSTAGED}
                        subject={subject}
                        session={session}
                        datatypeId={taskInput.datatype}
                        datasetId={taskInput.dataset_id}
                        tags={taskInput.tags}
                        datatypeTags={taskInput.datatype_tags}
                    />
                </CardBody>
            </Card>
        );
    }

    return (
        <Card p="0" m="1px" mb="2">
            <CardBody py="1" px="4">
                {taskDataForTaskInput.map((taskData) => (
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

export default FlowchartSideMenuAppInputs;
