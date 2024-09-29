import Datatype from '@/components/Datatype';
import DonutChart, { buildStatusSegements } from '@/components/DonutChart';
import { ENodeType, INodeDatatypeData } from '@/components/Flowchart/Flowchart.types';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { Box, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Handle, NodeProps, Position } from 'reactflow';
import { ETaskStatus } from '@/models/Instance.model';
import {
    useGetTaskDataByDataType,
    useGetStoreCompatibleDatasets,
    useGetStoreTasksByTaskIds,
} from '@/components/Flowchart/store/Flowchart.store.getters';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.utils';

const WIDTH = getWidth(ENodeType.DATATYPE);
const HEIGHT = getHeight(ENodeType.DATATYPE);

function FlowchartPipelineDatatypeNode({ data, id }: NodeProps<INodeDatatypeData>) {
    const { data: datatype } = useGetDataTypeById(data?.datatypeId);
    const taskData = useGetTaskDataByDataType(data.datatypeId, data.datatypeTags, data.datatypeTagsPass);
    const datasets = useGetStoreCompatibleDatasets(data.datatypeId, data.datatypeTags);

    const datasetsMinusTaskData = useMemo(() => {
        return datasets.filter((d) => !taskData.some((t) => t.datasetId === d._id));
    }, [taskData, datasets]);

    if (data.datatypeId === '58c33bcee13a50849b25879a') console.log({ taskData, datasets, datasetsMinusTaskData });

    const mappedTasks = useGetStoreTasksByTaskIds(taskData.map((t) => t.taskId || ''));
    const mappedDtvTasks = useGetStoreTasksByTaskIds(taskData.map((t) => t.dtvTaskId || ''));
    const mappedDtaTasks = useGetStoreTasksByTaskIds(taskData.map((t) => t.dtaTaskId || ''));

    const runProgress = useMemo(() => {
        return buildStatusSegements(
            mappedTasks
                .map((task, index) => {
                    if (mappedTasks[index]?.status === ETaskStatus.RUNNING) {
                        return task?.status;
                    } else if (mappedDtvTasks[index]?.status === ETaskStatus.RUNNING) {
                        return mappedDtvTasks[index]?.status;
                    } else if (mappedDtaTasks[index]?.status === ETaskStatus.RUNNING) {
                        return mappedDtaTasks[index]?.status;
                    } else {
                        const selectedTask = mappedDtaTasks[index] || mappedDtvTasks[index] || mappedTasks[index];
                        return selectedTask?.status;
                    }
                })
                .filter((x) => !!x)
        );
    }, [mappedTasks, mappedDtvTasks, mappedDtaTasks]);

    return (
        <>
            <Box
                width="450px"
                maxW="450px"
                textAlign="center"
                whiteSpace="nowrap"
                marginBottom="25px"
                position="absolute"
                left={-175}
                bottom="100"
                display="flex"
                justifyContent="center"
                flexDirection="column"
                alignItems="center"
            >
                <Datatype
                    size="xl"
                    noOfLines={10}
                    validator={!!datatype?.validator || false}
                    name={datatype?.name || ''}
                    supportsJupyterNotebook={datatype?.groupAnalysis || false}
                    datatypeTags={data?.datatypeTags || []}
                    datatypesPass={data?.datatypeTagsPass}
                />
            </Box>
            <Handle style={{ zIndex: 999 }} type="target" id={`${id}:input`} position={Position.Left} />
            <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                width={WIDTH}
                className="datatype-node-container"
                height={HEIGHT}
                bgColor="gray.300"
                borderRadius="50%"
                color="white"
            >
                <Box position="absolute">
                    <Text fontSize="3rem" color="gray.500">
                        {datasetsMinusTaskData.length + taskData.length}
                    </Text>
                </Box>
                <div style={{ marginTop: '2px', marginLeft: '1px' }}>
                    <DonutChart height="145px" fontSize="30px" width="145px" segments={runProgress} />
                </div>
            </Box>

            <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
        </>
    );
}

export default FlowchartPipelineDatatypeNode;
