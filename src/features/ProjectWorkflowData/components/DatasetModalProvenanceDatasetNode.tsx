import { IProvDatasetNode } from '@/hooks/useGetDatasetProvenance';
import { Box, Heading, Text } from '@chakra-ui/react';
import { Handle, NodeProps, Position } from 'reactflow';
import { IProvenanceFlowchartNodeData } from './DatasetModalProvenance.types';
import { NODE_HEIGHT, NODE_WIDTH } from './DatasetModalProvenance.helpers';
import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';

function DatasetModalProvenanceDatasetNode({ data, id }: NodeProps<IProvenanceFlowchartNodeData>) {
    const nodeData = data.node as IProvDatasetNode;
    const grpahLabel = nodeData.project?.name || '';
    const datatypeName = nodeData.datatype?.name || '';
    const metaSubject = nodeData.meta?.subject;
    const metaSession = nodeData.meta?.session;
    const metaRun = nodeData.meta?.run || '';
    const storageMethod = nodeData.storage || '';

    return (
        <>
            <Box width={NODE_WIDTH} height={NODE_HEIGHT} display="flex" alignItems="center" justifyContent="center">
                <Box
                    width="700px"
                    maxW="700px"
                    whiteSpace="wrap"
                    marginBottom="10px"
                    position="absolute"
                    left={-150}
                    display="flex"
                    justifyContent="center"
                    flexDirection="column"
                    textAlign="center"
                    alignItems="center"
                    color="black"
                >
                    <Heading fontSize="7rem" noOfLines={2} color="green">
                        {formatDatatypeToShortName(nodeData.datatype?.name || '')} Dataset {id}
                    </Heading>
                </Box>
                <Handle type="target" id={`${id}-target`} position={Position.Top} />
                <Handle type="source" id={`${id}-source`} position={Position.Bottom} />
            </Box>
        </>
    );

    // return (
    //     <Box sx={{ width: NODE_WIDTH, height: NODE_HEIGHT, backgroundColor: 'green' }}>
    //         <Handle type="target" id={`${id}-target`} position={Position.Top} />
    //         <Text>{nodeData.datatype?.name || ''}</Text>
    //         <Text>DATASET (ID: {id})</Text>
    //         <Handle type="source" id={`${id}-source`} position={Position.Bottom} />
    //     </Box>
    // );
}

export default DatasetModalProvenanceDatasetNode;
