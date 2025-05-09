import { IProvDatasetNode } from '@/hooks/useGetDatasetProvenance';
import { Box, Heading } from '@chakra-ui/react';
import { Handle, NodeProps, Position } from 'reactflow';
import { MAX_NUM_OF_LINES, NODE_HEIGHT, NODE_WIDTH } from './DatasetModalProvenance.helpers';
import { IProvenanceFlowchartNodeData } from './DatasetModalProvenance.types';
import './DatasetModalProvenanceNode.styles.css';

function DatasetModalProvenanceStorageNode({ data, id }: NodeProps<IProvenanceFlowchartNodeData>) {
    const nodeData = data.node as IProvDatasetNode;
    const { data: selectedData, type: selectedType } = data.selected;

    return (
        <Box width={NODE_WIDTH} height={NODE_HEIGHT} display="flex" alignItems="center" justifyContent="center">
            <Box className="node-container">
                <Heading fontSize="2rem" noOfLines={MAX_NUM_OF_LINES} color="gray.500" wordBreak="break-word">
                    {nodeData.storage || ''}
                    {nodeData.storageLocation && `/${nodeData.storageLocation}`}
                </Heading>
            </Box>
            <Handle type="target" id={`${id}-target`} position={Position.Left} />
            <Handle type="source" id={`${id}-source`} position={Position.Right} />
        </Box>
    );
}

export default DatasetModalProvenanceStorageNode;
