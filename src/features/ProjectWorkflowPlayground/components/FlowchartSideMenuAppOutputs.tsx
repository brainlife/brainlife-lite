import { Box, Card, CardBody } from '@chakra-ui/react';
import { useGetPlaygroundTaskData } from '../store/Playground.store';
import { Fragment } from 'react';
import AutocompleteSelectPlaygroundDatasetDisplay from './AutocompleteSelectPlaygroundDatasetDisplay';
import { ITask, ITaskOutput } from '@/models/Instance.model';
import { ITaskData } from '../ProjectWorkflow.types';
import { IApp } from '@/models/App.model';
import { datatypesAreEqual } from '@/utils/Datatype.helpers';

const getTaskDataForOutput = (
    output: ITaskOutput,
    outputTaskId: string | undefined,
    playgroundTaskData: ITaskData[]
) => {
    console.log({
        playgroundTaskData: playgroundTaskData.filter((task) => task.task._id === outputTaskId),
        output: output,
        outputTaskId,
    });
    return playgroundTaskData.find((taskData) => {
        // first check if dataset ids exist and are the same. If so, then return the taskData with the given datasetId as we know this is the right taskData
        if (output.dataset_id && taskData.dataset?._id) return output.dataset_id === taskData.dataset._id;
        if (!outputTaskId || !output.datatype || !taskData.task._id || !taskData.taskOutput.datatype) return false;
        // next, check that for the given input, there is a matching taskData
        return (
            outputTaskId === taskData?.task?._id &&
            datatypesAreEqual(
                { datatypeId: output.datatype, datatypeTags: output.datatype_tags || [] },
                {
                    datatypeId: taskData.taskOutput.datatype,
                    datatypeTags: taskData.taskOutput.datatype_tags || [],
                }
            )
        );
    });
};

function FlowchartSideMenuAppOutputs({ task, app }: { task: ITask; app: IApp }) {
    const playgroundTaskData = useGetPlaygroundTaskData();

    return (
        <Box>
            {(task?.config?._outputs || []).map((output) => {
                const taskData = getTaskDataForOutput(output, task?._id, playgroundTaskData);
                if (!taskData) return <Fragment key={output.id}></Fragment>;

                return (
                    <Card key={output.id} p="0" m="1px" mb="2">
                        <CardBody py="1" px="4">
                            <AutocompleteSelectPlaygroundDatasetDisplay taskData={taskData} />
                        </CardBody>
                    </Card>
                );
            })}
        </Box>
    );
}

export default FlowchartSideMenuAppOutputs;
