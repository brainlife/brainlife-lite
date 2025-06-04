import useGetDatasetProvenance from '@/hooks/useGetDatasetProvenance';
import { IDataset } from '@/models/Dataset.model';
import { Box, FormControl, FormLabel, Skeleton, Switch, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import ReactFlow, {
    Background,
    BackgroundVariant,
    MiniMap,
    useEdgesState,
    useNodesInitialized,
    useNodesState,
    useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { createProvenanceGraph, createSimpleProvenanceGraph } from './DatasetModalProvenance.helpers';
import './DatasetModalProvenance.styles.css';
import DatasetModalProvenanceDatasetNode from './DatasetModalProvenanceDatasetNode';
import DatasetModalProvenanceDetailBox from './DatasetModalProvenanceDetailBox';
import DatasetModalProvenanceOutputNode from './DatasetModalProvenanceOutputNode';
import DatasetModalProvenanceStorageNode from './DatasetModalProvenanceStorageNode';
import DatasetModalProvenanceTaskNode from './DatasetModalProvenanceTaskNode';
import DatasetModalProvenanceUserNode from './DatasetModalProvenanceUserNode';
import { EProvenanceFlowchartSelected, EProvenanceFlowchartType } from './DatasetModalProvenance.types';
import DatasetModalProvenanceSimpleGraphEdge from './DatasetModalProvenanceSimpleGraphEdge';

export const provenanceFlowchartNodeTypes = {
    [EProvenanceFlowchartType.DATASET]: DatasetModalProvenanceDatasetNode,
    [EProvenanceFlowchartType.OUTPUT]: DatasetModalProvenanceOutputNode,
    [EProvenanceFlowchartType.TASK]: DatasetModalProvenanceTaskNode,
    [EProvenanceFlowchartType.STORAGE]: DatasetModalProvenanceStorageNode,
    [EProvenanceFlowchartType.USER]: DatasetModalProvenanceUserNode,
};

export const provenanceFlowchartEdgeTypes = {
    simpleGraphEdge: DatasetModalProvenanceSimpleGraphEdge,
};

function DatasetModalProvenance({ dataset }: { dataset: IDataset | null | undefined }) {
    const { isLoading, data } = useGetDatasetProvenance(dataset?._id);
    const { fitView } = useReactFlow();
    const nodesInitialized = useNodesInitialized();

    const [showFullGraph, setShowFullGraph] = useState(false);

    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);

    useEffect(() => {
        const { nodes, edges } = showFullGraph
            ? createProvenanceGraph(data, dataset, EProvenanceFlowchartSelected.DATASET)
            : createSimpleProvenanceGraph(data, dataset, EProvenanceFlowchartSelected.DATASET);
        setNodes(nodes);
        setEdges(edges);

        console.log({ nodes, edges });

        if (!nodesInitialized) return;
        setTimeout(() => {
            fitView({
                duration: 500,
            });
        }, 0);
    }, [
        data,
        dataset,
        setEdges,
        setNodes,
        showFullGraph,
        fitView,
        nodesInitialized, // this is necessary to trigger the useEffect to run on graph init, otherwise fitView will not trigger on first open
    ]);

    if (isLoading) {
        return <Skeleton width="100%" height="100%" />;
    }

    if (nodes.length === 0) {
        return <Text color="warning">No provenance for this dataset</Text>;
    }

    return (
        <ReactFlow
            nodeTypes={provenanceFlowchartNodeTypes}
            edgeTypes={provenanceFlowchartEdgeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodes={nodes}
            edges={edges}
            nodesDraggable={true}
            selectionOnDrag={true}
            selectNodesOnDrag={false}
            minZoom={0.01}
            maxZoom={4}
        >
            <Box top="5px" right="0" position="absolute" width="150px">
                <FormControl display="flex" alignItems="center">
                    <Switch mr="2" zIndex={9} onChange={() => setShowFullGraph((prev) => !prev)} />
                    <FormLabel fontSize="small" mb="0">
                        {showFullGraph ? 'Full Graph' : 'Simplified Graph'}
                    </FormLabel>
                </FormControl>
            </Box>
            <DatasetModalProvenanceDetailBox showFullGraph={showFullGraph} />
            <MiniMap />
            <Background variant={BackgroundVariant.Dots} />
        </ReactFlow>
    );
}

export default DatasetModalProvenance;
