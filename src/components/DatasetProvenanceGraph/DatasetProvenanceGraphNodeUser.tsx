import { IProvTaskNode } from '@/domains/dataset/useGetDatasetProvenance';
import { userQueries } from '@/domains/user/userQueries';
import { Skeleton, Typography } from '@mui/material';
import { Handle, NodeProps, Position } from 'reactflow';
import { IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import { NODE_SIZE } from './DatasetProvenanceGraph.utils';
import { useQuery } from '@tanstack/react-query';
import DatasetProvenanceGraphNodeFrame from './DatasetProvenanceGraphNodeFrame';

function DatasetProvenanceGraphNodeUser({ data, id, selected }: NodeProps<IProvenanceFlowchartNodeData>) {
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
            <DatasetProvenanceGraphNodeFrame
                id={id}
                selected={selected}
                bgcolor="gray"
                title={
                    <Typography color="error" variant="body2">
                        Could not find user
                    </Typography>
                }
            >
                <Typography variant="caption" color="white">
                    USER
                </Typography>
            </DatasetProvenanceGraphNodeFrame>
        );
    }

    return (
        <DatasetProvenanceGraphNodeFrame
            id={id}
            selected={selected}
            bgcolor="brown"
            title={<Typography variant="body1">{user.fullname || ''}</Typography>}
        >
            <Typography variant="caption" color="white">
                USER
            </Typography>
        </DatasetProvenanceGraphNodeFrame>
    );
}

export default DatasetProvenanceGraphNodeUser;
