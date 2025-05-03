import useGetDatasetProvenance from '@/hooks/useGetDatasetProvenance';
import { IDataset } from '@/models/Dataset.model';
import { Skeleton } from '@chakra-ui/react';
import { Box } from '@mui/material';
import { useEffect, useMemo } from 'react';
import ReactFlow, {
    Background,
    BackgroundVariant,
    MiniMap,
    useEdgesState,
    useNodesInitialized,
    useNodesState,
    useReactFlow,
} from 'reactflow';
import { createGraphFromProv } from './DatasetModalProvenance.helpers';
import { EProvenanceFlowchartType } from './DatasetModalProvenance.types';
import DatasetModalProvenanceDatasetNode from './DatasetModalProvenanceDatasetNode';
import DatasetModalProvenanceOutputNode from './DatasetModalProvenanceOutputNode';
import DatasetModalProvenanceStorageNode from './DatasetModalProvenanceStorageNode';
import DatasetModalProvenanceTaskNode from './DatasetModalProvenanceTaskNode';

export const provenanceFlowchartNodeTypes = {
    [EProvenanceFlowchartType.DATASET]: DatasetModalProvenanceDatasetNode,
    [EProvenanceFlowchartType.OUTPUT]: DatasetModalProvenanceOutputNode,
    [EProvenanceFlowchartType.TASK]: DatasetModalProvenanceTaskNode,
    [EProvenanceFlowchartType.STORAGE]: DatasetModalProvenanceStorageNode,
};

function DatasetModalProvenance({ dataset }: { dataset: IDataset | null | undefined }) {
    const { isLoading, data } = useGetDatasetProvenance(dataset?._id);
    const { fitView } = useReactFlow();
    const x = useNodesInitialized();

    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);

    useMemo(() => {
        const { nodes, edges } = createGraphFromProv(data, dataset);
        setNodes(nodes);
        setEdges(edges);
    }, [data, dataset, setEdges, setNodes]);

    useEffect(() => {
        setTimeout(() => {
            fitView();
        }, 0);
    }, [fitView, x]);

    if (isLoading) {
        return <Skeleton />;
    }

    return (
        <Box width="100%" height="60vh" display="block">
            <ReactFlow
                nodeTypes={provenanceFlowchartNodeTypes}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                nodes={nodes}
                edges={edges}
                nodesDraggable={true}
                selectionOnDrag={true}
                selectNodesOnDrag={false}
                // onError={() => {}}

                minZoom={0.05}
                maxZoom={4}
            >
                <MiniMap position="bottom-right" pannable />
                <Background variant={BackgroundVariant.Dots} size={1} />
            </ReactFlow>
        </Box>
    );
}

export default DatasetModalProvenance;
