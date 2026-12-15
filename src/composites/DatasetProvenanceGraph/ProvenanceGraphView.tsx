import { IProv } from '@/domains/dataset/useGetDatasetProvenance';
import { IApp } from '@/domains/app/App.model';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { ITask } from '@/domains/instance/Instance.model';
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
// eslint-disable-next-line no-restricted-imports -- React Flow's required base stylesheet
import 'reactflow/dist/style.css';
import { createProvenanceGraph, createSimpleProvenanceGraph } from './DatasetProvenanceGraph.utils';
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

function ProvenanceGraphView({
    prov,
    selectedItem,
    selectedType,
    isLoading = false,
    emptyMessage = 'No provenance available',
    showFullGraph: showFullGraphProp,
    onShowFullGraphChange,
    showFullGraphToggle = true,
}: {
    prov: IProv | undefined;
    selectedItem: IApp | ITask | IDataset | null | undefined;
    selectedType: EProvenanceFlowchartSelected;
    isLoading?: boolean;
    emptyMessage?: string;
    showFullGraph?: boolean;
    onShowFullGraphChange?: (value: boolean) => void;
    showFullGraphToggle?: boolean;
}) {
    const { fitView } = useReactFlow();
    const nodesInitialized = useNodesInitialized();

    const [internalShowFullGraph, setInternalShowFullGraph] = useState(false);
    const showFullGraph = showFullGraphProp ?? internalShowFullGraph;

    const handleShowFullGraphChange = (value: boolean) => {
        if (onShowFullGraphChange) {
            onShowFullGraphChange(value);
        } else {
            setInternalShowFullGraph(value);
        }
    };

    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);

    useEffect(() => {
        if (!selectedItem || !prov) {
            setNodes([]);
            setEdges([]);
            return;
        }

        const { nodes: nextNodes, edges: nextEdges } = showFullGraph
            ? createProvenanceGraph(prov, selectedItem, selectedType)
            : createSimpleProvenanceGraph(prov, selectedItem, selectedType);
        setNodes(nextNodes);
        setEdges(nextEdges);

        if (!nodesInitialized) return;
        setTimeout(() => {
            fitView({ maxZoom: 1, duration: 500, padding: 0.3 });
        }, 0);
    }, [prov, selectedItem, selectedType, setEdges, setNodes, showFullGraph, fitView, nodesInitialized]);

    if (isLoading) {
        return <Skeleton width="100%" height="100%" sx={{ transform: 'none', transformOrigin: '0 0' }} />;
    }

    if (!prov?.nodes?.length) {
        return (
            <Typography color="text.secondary" variant="body2" sx={{ m: 2 }}>
                {emptyMessage}
            </Typography>
        );
    }

    if (nodes.length === 0) {
        return (
            <Typography color="warning.main" variant="body2" sx={{ m: 2 }}>
                {emptyMessage}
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
            {showFullGraphToggle && (
                <Box top="5px" right="0" position="absolute" width="150px">
                    <FormGroup>
                        <FormControlLabel
                            control={
                                <Switch
                                    sx={{ zIndex: 9 }}
                                    checked={showFullGraph}
                                    onChange={(_, checked) => handleShowFullGraphChange(checked)}
                                />
                            }
                            slotProps={{
                                typography: { variant: 'body2', sx: { whiteSpace: 'nowrap', fontSize: '12px' } },
                            }}
                            label={showFullGraph ? 'Full Graph' : 'Simplified Graph'}
                        />
                    </FormGroup>
                </Box>
            )}
            <DatasetProvenanceGraphDetailBox showFullGraph={showFullGraph} />
            <MiniMap />
            <Background variant={BackgroundVariant.Dots} />
        </ReactFlow>
    );
}

export default ProvenanceGraphView;
