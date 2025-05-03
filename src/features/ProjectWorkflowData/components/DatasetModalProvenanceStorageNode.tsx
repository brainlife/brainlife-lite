import { Box, Text } from '@chakra-ui/react';
import { Handle, NodeProps, Position } from 'reactflow';
import { IProvenanceFlowchartNodeData } from './DatasetModalProvenance.types';
import { IProvDatasetNode } from '@/hooks/useGetDatasetProvenance';
import { NODE_HEIGHT, NODE_WIDTH } from './DatasetModalProvenance.helpers';

function DatasetModalProvenanceStorageNode({ data, id }: NodeProps<IProvenanceFlowchartNodeData>) {
    const nodeData = data.node as IProvDatasetNode;
    const { data: selectedData, type: selectedType } = data.selected;

    return (
        <Box width={NODE_WIDTH} height={NODE_HEIGHT} backgroundColor="lightgreen" padding="4px">
            <Handle type="target" id={`${id}-target`} position={Position.Top} />
            {nodeData.storage} {nodeData.storageLocation}
            <Text>STORAGE {id}</Text>
            <Handle type="source" id={`${id}-source`} position={Position.Bottom} />
        </Box>
    );
}

export default DatasetModalProvenanceStorageNode;
