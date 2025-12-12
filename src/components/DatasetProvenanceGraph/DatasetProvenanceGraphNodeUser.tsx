import { IProvTaskNode } from '@/hooks/useGetDatasetProvenance';
import { userQueries } from '@/hooks/userQueries';
import { Box } from '@chakra-ui/react';
import { Skeleton, Typography } from '@mui/material';
import { Handle, NodeProps, Position } from 'reactflow';
import { IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import { NODE_SIZE } from './DatasetProvenanceGraph.utils';
import { useQuery } from '@tanstack/react-query';

function DatasetProvenanceGraphNodeUser({ data, id }: NodeProps<IProvenanceFlowchartNodeData>) {
    const nodeData = data.node as IProvTaskNode;
    const user = nodeData?.user; // this should exist as

    const { data: userData, isLoading } = useQuery(userQueries.detail(user?.sub?.toString() || ''));

    if (isLoading) {
        return (
            <>
                <Handle type="target" id={`${id}-target`} position={Position.Left} />
                <Skeleton height={NODE_SIZE} width={NODE_SIZE} variant="circular" />
                <Handle type="source" id={`${id}-source`} position={Position.Right} />
            </>
        );
    }

    if (!user || !userData) {
        return (
            <>
                <Box className="node-title-container" sx={{ bottom: `${NODE_SIZE + 10}px` }}>
                    <Typography color="error" variant="body2">
                        Could not find user
                    </Typography>
                </Box>
                <Handle type="target" id={`${id}-target`} position={Position.Left} />
                <Box
                    className="node"
                    sx={{ width: `${NODE_SIZE}px`, height: `${NODE_SIZE}px`, backgroundColor: 'gray' }}
                >
                    <Typography variant="caption" color="white">
                        USER
                    </Typography>
                </Box>
                <Handle type="source" id={`${id}-source`} position={Position.Right} />
            </>
        );
    }

    return (
        <>
            <Box className="node-title-container" sx={{ bottom: `${NODE_SIZE + 10}px` }}>
                <Typography variant="body1">{user.fullname || ''}</Typography>
            </Box>
            <Handle type="target" id={`${id}-target`} position={Position.Left} />
            <Box className="node" sx={{ width: `${NODE_SIZE}px`, height: `${NODE_SIZE}px`, backgroundColor: 'brown' }}>
                <Typography variant="caption" color="white">
                    USER
                </Typography>
            </Box>
            <Handle type="source" id={`${id}-source`} position={Position.Right} />
        </>
    );
}

export default DatasetProvenanceGraphNodeUser;
