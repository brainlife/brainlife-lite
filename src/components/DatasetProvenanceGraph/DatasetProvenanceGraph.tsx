import useGetDatasetProvenance from '@/hooks/useGetDatasetProvenance';
import { IDataset } from '@/models/Dataset.model';
import { Box, FormControlLabel, FormGroup, Skeleton, Switch, Typography } from '@mui/material';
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
import { createProvenanceGraph, createSimpleProvenanceGraph } from './DatasetProvenanceGraph.utils';
import './DatasetProvenanceGraph.styles.css';
import { EProvenanceFlowchartSelected, EProvenanceFlowchartType } from './DatasetProvenanceGraph.types';
import DatasetProvenanceGraphNodeDataset from './DatasetProvenanceGraphNodeDataset';
import DatasetProvenanceGraphDetailBox from './DatasetProvenanceGraphDetailBox';
import DatasetProvenanceGraphNodeOutput from './DatasetProvenanceGraphNodeOutput';
import DatasetProvenanceGraphEdgeSimple from './DatasetProvenanceGraphEdgeSimple';
import DatasetProvenanceGraphNodeStorage from './DatasetProvenanceGraphNodeStorage';
import DatasetProvenanceGraphNodeTask from './DatasetProvenanceGraphNodeTask';
import DatasetProvenanceGraphNodeUser from './DatasetProvenanceGraphNodeUser';

export const provenanceFlowchartNodeTypes = {
    [EProvenanceFlowchartType.DATASET]: DatasetProvenanceGraphNodeDataset,
    [EProvenanceFlowchartType.OUTPUT]: DatasetProvenanceGraphNodeOutput,
    [EProvenanceFlowchartType.TASK]: DatasetProvenanceGraphNodeTask,
    [EProvenanceFlowchartType.STORAGE]: DatasetProvenanceGraphNodeStorage,
    [EProvenanceFlowchartType.USER]: DatasetProvenanceGraphNodeUser,
};

export const provenanceFlowchartEdgeTypes = {
    simpleGraphEdge: DatasetProvenanceGraphEdgeSimple,
};

function DatasetProvenanceGraph({ dataset }: { dataset: IDataset | null | undefined }) {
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

        if (!nodesInitialized) return;
        setTimeout(() => {
            fitView({ maxZoom: 1, duration: 500, padding: 0.3 });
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
        return <Skeleton width="100%" height="100%" sx={{ transform: 'none', transformOrigin: '0 0' }} />;
    }

    if (nodes.length === 0) {
        return (
            <Typography color="warning" variant="body2" sx={{ margin: '1rem' }}>
                No provenance for this dataset
            </Typography>
        );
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
                <FormGroup>
                    <FormControlLabel
                        control={
                            <Switch
                                sx={{ zIndex: 9 }}
                                value={showFullGraph}
                                checked={showFullGraph}
                                onChange={() => setShowFullGraph((prev) => !prev)}
                            />
                        }
                        slotProps={{ typography: { variant: 'body2', sx: { whiteSpace: 'nowrap', fontSize: '12px' } } }}
                        label={showFullGraph ? 'Full Graph' : 'Simplified Graph'}
                    />
                </FormGroup>
            </Box>
            <DatasetProvenanceGraphDetailBox showFullGraph={showFullGraph} />
            <MiniMap />
            <Background variant={BackgroundVariant.Dots} />
        </ReactFlow>
    );
}

export default DatasetProvenanceGraph;
