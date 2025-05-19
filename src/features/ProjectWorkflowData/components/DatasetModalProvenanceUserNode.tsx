import { IProvTaskNode } from '@/hooks/useGetDatasetProvenance';
import useGetUserById from '@/hooks/useGetUserById';
import { WarningIcon } from '@chakra-ui/icons';
import { Box, Heading, Spinner } from '@chakra-ui/react';
import { Handle, NodeProps, Position } from 'reactflow';
import { MAX_NUM_OF_LINES, NODE_HEIGHT, NODE_WIDTH } from './DatasetModalProvenance.helpers';
import { IProvenanceFlowchartNodeData } from './DatasetModalProvenance.types';

function DatasetModalProvenanceUserNode({ data, id }: NodeProps<IProvenanceFlowchartNodeData>) {
    const nodeData = data.node as IProvTaskNode;
    const user = nodeData?.user; // this should exist as

    const { data: userData, isLoading } = useGetUserById(user?.sub?.toString() || '');

    if (isLoading) {
        return (
            <Box width={NODE_WIDTH} height={NODE_HEIGHT} display="flex" alignItems="center" justifyContent="center">
                <Box>
                    <Heading
                        fontSize="5rem"
                        noOfLines={2}
                        marginLeft="1rem"
                        display="flex"
                        flexDirection="column"
                        alignItems="center"
                    >
                        <Spinner width={NODE_HEIGHT - 100} color="primary" height={NODE_HEIGHT - 100} />
                    </Heading>
                </Box>
                <Handle type="target" id={`${id}-target`} position={Position.Left} />
                <Handle type="source" id={`${id}-source`} position={Position.Right} />
            </Box>
        );
    }

    if (!user || !userData) {
        return (
            <Box width={NODE_WIDTH} height={NODE_HEIGHT} display="flex" alignItems="center" justifyContent="center">
                <Box className="node-container" color="error" border="4px solid" borderColor="error">
                    <Heading
                        fontSize="5rem"
                        noOfLines={MAX_NUM_OF_LINES}
                        marginLeft="1rem"
                        display="flex"
                        flexDirection="column"
                        alignItems="center"
                    >
                        <WarningIcon />
                        Could not find user
                    </Heading>
                </Box>
                <Handle type="target" id={`${id}-target`} position={Position.Left} />
                <Handle type="source" id={`${id}-source`} position={Position.Right} />
            </Box>
        );
    }

    return (
        <Box width={NODE_WIDTH} height={NODE_HEIGHT} display="flex" alignItems="center" justifyContent="center">
            <Handle type="target" id={`${id}-target`} position={Position.Left} />
            <Box className="node-container" color="blgrayue.700">
                <Heading fontSize="2rem" noOfLines={MAX_NUM_OF_LINES} wordBreak="break-word">
                    {user?.fullname || ''}
                </Heading>
            </Box>
            <Handle type="source" id={`${id}-source`} position={Position.Right} />
        </Box>
    );
}

export default DatasetModalProvenanceUserNode;
