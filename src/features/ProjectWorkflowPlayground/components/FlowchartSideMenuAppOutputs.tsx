import { IApp } from '@/models/App.model';
import { ITask, ITaskOutput } from '@/models/Instance.model';
import { datatypesAreEqual } from '@/utils/Datatype.helpers';
import { Box, Card, CardBody, Text } from '@chakra-ui/react';
import { ITaskData } from '../ProjectWorkflow.types';
import { useGetPlaygroundTaskData } from '../store/Playground.store';
import AutocompleteSelectPlaygroundDatasetDisplay from './AutocompleteSelectPlaygroundDatasetDisplay';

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

function FlowchartSideMenuAppOutputs({ task }: { task: ITask; app: IApp }) {
    const playgroundTaskData = useGetPlaygroundTaskData();

    const outputs = (task.config?._outputs || [])
        .map((output) => getTaskDataForOutput(output, task?._id, playgroundTaskData))
        .filter((x) => !!x);

    if (outputs.length === 0) {
        return (
            <Box>
                <Text color="warning" fontSize="sm">
                    No outputs generated
                </Text>
            </Box>
        );
    }

    return (
        <Box>
            {outputs.map((taskData) => {
                return (
                    <Card key={taskData.taskOutput.id} p="0" m="1px" mb="2">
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
