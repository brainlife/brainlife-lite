import useGetDatasetProvenance from '@/hooks/useGetDatasetProvenance';
import { IDataset } from '@/models/Dataset.model';
import { Skeleton } from '@chakra-ui/react';
import { Box } from '@mui/material';
import { useMemo } from 'react';
import ReactFlow, { Background, BackgroundVariant, ReactFlowProvider } from 'reactflow';
import { createGraphFromProv } from './DatasetModalProvenance.helpers';

function DatasetModalProvenance({ dataset }: { dataset: IDataset | null | undefined }) {
    const { isLoading, data } = useGetDatasetProvenance(dataset?._id);

    const { edges, nodes } = useMemo(() => {
        return createGraphFromProv(data);
    }, [data]);

    if (isLoading) {
        return <Skeleton />;
    }

    return (
        <ReactFlowProvider>
            <Box width="100%" height="300px">
                <ReactFlow onError={() => {}} nodes={nodes} edges={edges} fitView minZoom={0.05} maxZoom={4}>
                    <Background variant={BackgroundVariant.Dots} size={1} />
                </ReactFlow>
            </Box>
        </ReactFlowProvider>
    );
}

export default DatasetModalProvenance;
