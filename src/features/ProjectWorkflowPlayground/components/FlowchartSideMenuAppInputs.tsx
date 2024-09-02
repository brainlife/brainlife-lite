import { IApp } from '@/models/App.model';
import { ITask, ITaskInput } from '@/models/Instance.model';
import { datatypesAreEqual } from '@/utils/Datatype.helpers';
import { Box, Card, CardBody, Text } from '@chakra-ui/react';
import { ITaskData } from '../ProjectWorkflow.types';
import { useGetPlaygroundTaskData } from '../store/Playground.store';
import AutocompleteSelectPlaygroundDatasetDisplay from './AutocompleteSelectPlaygroundDatasetDisplay';
import { Fragment } from 'react';

const getTaskDataForInput = (
    { dataset_id, datatype, task_id, datatype_tags }: ITaskInput,
    playgroundTaskData: ITaskData[]
) => {
    return playgroundTaskData.find((taskData) => {
        // first check if dataset ids exist and are the same. If so, then return the taskData with the given datasetId as we know this is the right taskData
        if (dataset_id && taskData.dataset?._id) return dataset_id === taskData.dataset._id;
        if (!task_id || !datatype || !taskData.task._id || !taskData.taskOutput.datatype) return false;
        // next, check that for the given input, there is a matching taskData
        const taskDataId = taskData.dtvTask ? taskData.dtvTask._id : taskData.task._id;
        return (
            task_id === taskDataId &&
            datatypesAreEqual(
                { datatypeId: datatype, datatypeTags: datatype_tags || [] },
                {
                    datatypeId: taskData.taskOutput.datatype,
                    datatypeTags: taskData.taskOutput.datatype_tags || [],
                }
            )
        );
    });
};

// TODO: having issues figuring out how to show all of the different data types. This is due to the fact that sometimes the datatype taskId comes from the task that produced the data,
// and sometimes it comes from validators...need to figure out how to make this behavior consistent

function FlowchartSideMenuAppInputs({ task }: { task: ITask; app: IApp }) {
    const playgroundTaskData = useGetPlaygroundTaskData();
    const inputs = task.config?._inputs || [];

    if (inputs.length === 0) {
        return (
            <Box>
                <Text color="warning" fontSize="sm">
                    No inputs
                </Text>
            </Box>
        );
    }

    return (
        <Box>
            {inputs.map((input) => {
                const taskData = getTaskDataForInput(input, playgroundTaskData);
                if (!taskData) return <Fragment key={input.id}></Fragment>;

                return (
                    <Card key={input.id} p="0" m="1px" mb="2">
                        <CardBody py="1" px="4">
                            {/* TODO: add more details to this data type */}
                            <AutocompleteSelectPlaygroundDatasetDisplay taskData={taskData} />
                        </CardBody>
                    </Card>
                );
            })}
        </Box>
    );
}

export default FlowchartSideMenuAppInputs;
