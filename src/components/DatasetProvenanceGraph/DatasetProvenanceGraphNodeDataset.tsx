import { IProvDatasetNode } from '@/hooks/useGetDatasetProvenance';
import { Box, Typography } from '@mui/material';
import { Handle, NodeProps, Position } from 'reactflow';
import Datatype from '../Datatype';
import { IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import { NODE_SIZE } from './DatasetProvenanceGraph.utils';
import './DatasetProvenanceGraphNode.styles.css';

function DatasetProvenanceGraphNodeDataset({ data, id }: NodeProps<IProvenanceFlowchartNodeData>) {
    const nodeData = data.node as IProvDatasetNode;
    const datatypeTags = nodeData.datatypeTags || [];
    const storageMethod = nodeData.storage || '';

    return (
        <>
            <Box className="node-title-container" sx={{ bottom: `${NODE_SIZE + 10}px` }}>
                <Datatype
                    size="md"
                    useShortName
                    name={nodeData.datatype?.name || ''}
                    datatypeTags={datatypeTags}
                    displayMode="single-line-ellipses"
                    annotations={[]}
                />
            </Box>
            <Handle type="target" id={`${id}-target`} position={Position.Left} />
            <Box
                className="node"
                sx={{
                    width: `${NODE_SIZE}px`,
                    height: `${NODE_SIZE}px`,
                    backgroundColor: 'lightgray',
                }}
            >
                <Typography variant="caption" sx={{ color: 'black' }}>
                    DATASET
                </Typography>
                <Typography sx={{ wordBreak: 'break-word', color: 'black' }} variant="body2" className="line-clamp-4">
                    {storageMethod === 'copy' && `(copy)`}
                </Typography>
            </Box>
            <Handle type="source" id={`${id}-source`} position={Position.Right} />
        </>
    );
}

export default DatasetProvenanceGraphNodeDataset;
