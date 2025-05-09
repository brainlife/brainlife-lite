import { IProvTaskNode } from '@/hooks/useGetDatasetProvenance';
import { IApp } from '@/models/App.model';
import { Box, Heading } from '@chakra-ui/react';
import { Handle, NodeProps, Position } from 'reactflow';
import { MAX_NUM_OF_LINES, NODE_HEIGHT, NODE_WIDTH, toUserFriendlyServiceName } from './DatasetModalProvenance.helpers';
import { EProvenanceFlowchartSelected, IProvenanceFlowchartNodeData } from './DatasetModalProvenance.types';
import './DatasetModalProvenanceNode.styles.css';

function DatasetModalProvenanceTaskNode({ data, id }: NodeProps<IProvenanceFlowchartNodeData>) {
    const nodeData = data.node as IProvTaskNode;
    const { data: selectedData, type: selectedType } = data.selected;
    let nodeLabel = '';
    if (selectedType === EProvenanceFlowchartSelected.APP && (selectedData as IApp)._id === nodeData.appId) {
        nodeLabel = 'This App';
    } else if (selectedType === EProvenanceFlowchartSelected.TASK && (selectedData as IApp)._id === nodeData.appId) {
        nodeLabel = 'This Task';
    } else if (nodeData.service === 'brainlife/app-noop' || nodeData.service === 'soichih/sca-service-noop') {
        nodeLabel = 'Uploader';
    } else {
        nodeLabel = toUserFriendlyServiceName(nodeData.service || '');
    }

    return (
        <Box width={NODE_WIDTH} height={NODE_HEIGHT} display="flex" alignItems="center" justifyContent="center">
            <Box className="node-container" color="blue.500">
                <Heading wordBreak="break-word" noOfLines={MAX_NUM_OF_LINES}>
                    {nodeLabel || ''}
                </Heading>
            </Box>
            <Handle type="target" id={`${id}-target`} position={Position.Left} />
            <Handle type="source" id={`${id}-source`} position={Position.Right} />
        </Box>
    );

    // return (
    //     <Box
    //         sx={{
    //             width: NODE_WIDTH,
    //             height: NODE_HEIGHT,
    //             borderColor: 'gray.600',
    //             borderWidth: '6px',
    //             backgroundColor: 'white',
    //             borderRadius: '8px',
    //             padding: '4px',
    //         }}
    //     >
    //         <Handle type="target" id={`${id}-target`} position={Position.Top} />
    //         <Text>
    //             {nodeLabel} | {nodeRuntime ? `${nodeRuntime} mins` : ''}
    //         </Text>
    //         <Text>APP (ID: {id})</Text>
    //         <Handle type="source" id={`${id}-source`} position={Position.Bottom} />
    //     </Box>
    // );
}

export default DatasetModalProvenanceTaskNode;
