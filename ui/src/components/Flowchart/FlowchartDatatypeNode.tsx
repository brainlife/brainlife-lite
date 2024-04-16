import { Handle, NodeProps, Position } from 'reactflow';
import { Box, Heading } from '@chakra-ui/react';
import './FlowchartAppNodes.styles.css';
import { NODE_HEIGHT, NODE_WIDTH } from './utils';
import { IDataType } from '../../hooks/useGetDataTypes';

function FlowchartDatatypeNode({ data }: NodeProps<IDataType>) {
    return (
        <>
            <Handle type="target" position={Position.Top} />
            <Box width={NODE_WIDTH} height={NODE_HEIGHT} className="app-node-container">
                <Heading textAlign="center" size="sm">
                    {data.name}
                </Heading>
            </Box>
            <Handle type="source" position={Position.Bottom} id="a" />
        </>
    );
}

export default FlowchartDatatypeNode;
