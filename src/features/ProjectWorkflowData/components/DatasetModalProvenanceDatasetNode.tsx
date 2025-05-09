import { IProvDatasetNode } from '@/hooks/useGetDatasetProvenance';
import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { Box, Heading } from '@chakra-ui/react';
import { Handle, NodeProps, Position } from 'reactflow';
import { MAX_NUM_OF_LINES, NODE_HEIGHT, NODE_WIDTH } from './DatasetModalProvenance.helpers';
import { IProvenanceFlowchartNodeData } from './DatasetModalProvenance.types';
import './DatasetModalProvenanceNode.styles.css';

function DatasetModalProvenanceDatasetNode({ data, id }: NodeProps<IProvenanceFlowchartNodeData>) {
    const nodeData = data.node as IProvDatasetNode;
    const datatypeTags = nodeData.datatypeTags || [];
    const grpahLabel = nodeData.project?.name || '';
    const datatypeName = nodeData.datatype?.name || '';
    const metaSubject = nodeData.meta?.subject;
    const metaSession = nodeData.meta?.session;
    const metaRun = nodeData.meta?.run || '';
    const storageMethod = nodeData.storage || '';

    return (
        <Box width={NODE_WIDTH} height={NODE_HEIGHT} display="flex" alignItems="center" justifyContent="center">
            <Box className="node-container">
                <Heading noOfLines={MAX_NUM_OF_LINES} color="gray.500" wordBreak="break-word">
                    {storageMethod === 'copy' && `(copy)`} {formatDatatypeToShortName(nodeData.datatype?.name || '')}{' '}
                    {datatypeTags.length > 0 && `(+${datatypeTags.length})`}
                </Heading>
            </Box>
            <Handle type="target" id={`${id}-target`} position={Position.Left} />
            <Handle type="source" id={`${id}-source`} position={Position.Right} />
        </Box>
    );
}

export default DatasetModalProvenanceDatasetNode;
