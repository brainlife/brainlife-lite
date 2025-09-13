import { IProvDatasetNode } from '@/hooks/useGetDatasetProvenance';
import { Box } from '@chakra-ui/react';
import { Typography } from '@mui/material';
import { Handle, NodeProps, Position } from 'reactflow';
import { IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import { NODE_SIZE } from './DatasetProvenanceGraph.utils';
import './DatasetProvenanceGraphNode.styles.css';

function DatasetProvenanceGraphNodeStorage({ data, id }: NodeProps<IProvenanceFlowchartNodeData>) {
    const nodeData = data.node as IProvDatasetNode;

    return (
        <>
            <Box className="node-title-container" sx={{ bottom: `${NODE_SIZE + 10}px` }}>
                <Typography variant="body1" sx={{ wordBreak: 'break-word' }} className="line-clamp-4">
                    {nodeData.storage || ''}
                </Typography>
                <Typography variant="body1" sx={{ wordBreak: 'break-word' }} className="line-clamp-4">
                    {nodeData.storageLocation && `${nodeData.storageLocation}`}
                </Typography>
            </Box>
            <Handle type="target" id={`${id}-target`} position={Position.Left} />
            <Box className="node" sx={{ width: `${NODE_SIZE}px`, height: `${NODE_SIZE}px`, backgroundColor: 'gray' }}>
                <Typography variant="caption" color="white">
                    STORAGE
                </Typography>
            </Box>
            <Handle type="source" id={`${id}-source`} position={Position.Right} />
        </>
    );
}

export default DatasetProvenanceGraphNodeStorage;
