import { IProvTaskNode } from '@/hooks/useGetDatasetProvenance';
import { IApp } from '@/models/App.model';
import { Box } from '@chakra-ui/react';
import { Typography } from '@mui/material';
import { Handle, NodeProps, Position } from 'reactflow';
import { EProvenanceFlowchartSelected, IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import { NODE_SIZE, toUserFriendlyServiceName } from './DatasetProvenanceGraph.utils';
import './DatasetProvenanceGraphNode.styles.css';

function DatasetProvenanceGraphNodeTask({ data, id }: NodeProps<IProvenanceFlowchartNodeData>) {
    const nodeData = data.node as IProvTaskNode;
    const { data: selectedData, type: selectedType } = data.selected;
    let nodeLabel = '';
    if (selectedType === EProvenanceFlowchartSelected.APP && (selectedData as IApp)._id === nodeData.appId) {
        nodeLabel = 'This App';
    } else if (selectedType === EProvenanceFlowchartSelected.TASK && (selectedData as IApp)._id === nodeData.taskId) {
        nodeLabel = 'This Task';
    } else if (nodeData.service === 'brainlife/app-noop' || nodeData.service === 'soichih/sca-service-noop') {
        nodeLabel = 'Uploader';
    } else {
        nodeLabel = toUserFriendlyServiceName(nodeData.service || '');
    }

    return (
        <>
            <Box className="node-title-container" sx={{ bottom: `${NODE_SIZE + 10}px` }}>
                <Typography variant="body1" sx={{ wordBreak: 'break-word' }} className="line-clamp-4">
                    {nodeLabel || ''}
                </Typography>
            </Box>
            <Handle type="target" id={`${id}-target`} position={Position.Left} />
            <Box
                className="node"
                sx={{
                    width: `${NODE_SIZE}px`,
                    height: `${NODE_SIZE}px`,
                    background: 'var(--mui-palette-info-main)',
                }}
            >
                <Typography variant="caption" color="white">
                    TASK
                </Typography>
            </Box>
            <Handle type="source" id={`${id}-source`} position={Position.Right} />
        </>
    );
}

export default DatasetProvenanceGraphNodeTask;
