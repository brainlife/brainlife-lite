import Datatype from '@/components/Datatype';
import DonutChart, { buildStatusSegements } from '@/components/DonutChart';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.helpers';
import { ENodeType, INodeDatatypeData } from '@/components/Flowchart/Flowchart.types';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { Box, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Handle, NodeProps, Position } from 'reactflow';
import {
    useGetStoreDatasetsByDataType,
    useGetStoreTasksByTaskIds,
    useGetTaskDataByDataTypeIdentifier,
} from '../store/Playground.store';

const WIDTH = getWidth(ENodeType.DATATYPE);
const HEIGHT = getHeight(ENodeType.DATATYPE);

function FlowchartDatatypeNode({ data, id }: NodeProps<INodeDatatypeData>) {
    const { data: datatype } = useGetDataTypeById(data?.datatypeId);
    const taskData = useGetTaskDataByDataTypeIdentifier(
        data.datatypeId,
        data.datatypeTags,
        data.datatypeIdentifier,
        data.datatypeTagsPass
    );
    const datasets = useGetStoreDatasetsByDataType(
        data.datatypeId,
        data.datatypeTags,
        data.datatypeIdentifier,
        data.datatypeTagsPass
    );

    const datasetsMinusTaskData = useMemo(() => {
        return datasets.filter((d) => !taskData.some((t) => t.datasetId === d._id));
    }, [taskData, datasets]);

    const mappedTasks = useGetStoreTasksByTaskIds(
        taskData.map((t) => {
            if (t.dtaTaskId) return t.dtaTaskId;
            if (t.dtvTaskId) return t.dtvTaskId;
            if (t.taskId) return t.taskId;
            return '';
        })
    );

    const runProgress = useMemo(() => {
        return buildStatusSegements(mappedTasks.map((task) => task?.status).filter((x) => !!x));
    }, [mappedTasks]);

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
                className="zoomed-out-datatype-node-container"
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

export default FlowchartDatatypeNode;
