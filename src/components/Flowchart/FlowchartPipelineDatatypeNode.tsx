import DatatypeChakra from '@/components/DatatypeChakra';
import { ENodeType, INodeDatatypeData } from '@/components/Flowchart/Flowchart.types';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.utils';
import {
    useGetStoreCompatibleDatasets,
    useGetTaskDataByDataType,
} from '@/components/Flowchart/store/Flowchart.store.getters';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { Box, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Handle, NodeProps, Position } from 'reactflow';

const WIDTH = getWidth(ENodeType.DATATYPE);
const HEIGHT = getHeight(ENodeType.DATATYPE);

function FlowchartPipelineDatatypeNode({ data, id }: NodeProps<INodeDatatypeData>) {
    const { data: datatype } = useGetDataTypeById(data?.datatypeId);
    const taskData = useGetTaskDataByDataType(data.datatypeId, data.datatypeTags, data.datatypeTagsPass);
    const datasets = useGetStoreCompatibleDatasets(data.datatypeId, data.datatypeTags);

    const datasetsMinusTaskData = useMemo(() => {
        return datasets.filter((d) => !taskData.some((t) => t.datasetId === d._id));
    }, [taskData, datasets]);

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
                <DatatypeChakra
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
            <Box width={WIDTH} height={HEIGHT} className="datatype-node-container">
                <Box position="absolute">
                    <Text fontSize="3rem" color="gray.500">
                        {datasetsMinusTaskData.length + taskData.length}
                    </Text>
                </Box>
            </Box>

            <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
        </>
    );
}

export default FlowchartPipelineDatatypeNode;
