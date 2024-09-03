import Datatype from '@/components/Datatype';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { Box } from '@chakra-ui/react';
import { Handle, NodeProps, Position } from 'reactflow';
import { FlowchartNodeType, INodeDatatypeData } from '../ProjectWorkflow.types';
import { useGetStoreTaskOutputById } from '../store/Playground.store';
import { getWidth } from './Flowchart.helpers';

const WIDTH = getWidth(FlowchartNodeType.DatatypeNode);
const HEIGHT = getWidth(FlowchartNodeType.DatatypeNode);

function FlowchartDatatypeNodeZoomedOutView({ data, id }: NodeProps<INodeDatatypeData>) {
    const taskOutput = useGetStoreTaskOutputById(data.taskId, data.outputId);
    const { data: datatype } = useGetDataTypeById(taskOutput?.datatype);

    return (
        <>
            <Box
                width="600px"
                maxW="1000px"
                whiteSpace="nowrap"
                marginBottom="10px"
                position="absolute"
                left={-250}
                bottom="100"
                display="flex"
                justifyContent="center"
                flexDirection="column"
                alignItems="center"
            >
                <Datatype
                    size="xl"
                    name={datatype?.name || ''}
                    supportsJupyterNotebook={datatype?.groupAnalysis || false}
                    datatypeTags={[]}
                />
            </Box>
            <Handle style={{ zIndex: 999 }} type="target" id={`${id}:input`} position={Position.Left} />
            <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                width={WIDTH}
                className="zoomed-out-app-node-container"
                height={HEIGHT}
                bgColor="gray.400"
                borderRadius="50%"
                color="white"
            ></Box>
            <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
        </>
    );
}

export default FlowchartDatatypeNodeZoomedOutView;
