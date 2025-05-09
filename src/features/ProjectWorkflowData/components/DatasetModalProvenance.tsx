import useGetDatasetProvenance from '@/hooks/useGetDatasetProvenance';
import { IDataset } from '@/models/Dataset.model';
import { Skeleton } from '@chakra-ui/react';
import { useEffect, useMemo, useState } from 'react';
import ReactFlow, {
    Background,
    BackgroundVariant,
    Node,
    useEdgesState,
    useNodesInitialized,
    useNodesState,
    useReactFlow,
} from 'reactflow';
import { createGraphFromProv } from './DatasetModalProvenance.helpers';
import { EProvenanceFlowchartType, IProvenanceFlowchartNodeData } from './DatasetModalProvenance.types';
import DatasetModalProvenanceDatasetNode from './DatasetModalProvenanceDatasetNode';
import DatasetModalProvenanceDetailBox from './DatasetModalProvenanceDetailBox';
import DatasetModalProvenanceOutputNode from './DatasetModalProvenanceOutputNode';
import DatasetModalProvenanceStorageNode from './DatasetModalProvenanceStorageNode';
import DatasetModalProvenanceTaskNode from './DatasetModalProvenanceTaskNode';
import DatasetModalProvenanceUserNode from './DatasetModalProvenanceUserNode';
import './DatasetModalProvenance.styles.css';

export const provenanceFlowchartNodeTypes = {
    [EProvenanceFlowchartType.DATASET]: DatasetModalProvenanceDatasetNode,
    [EProvenanceFlowchartType.OUTPUT]: DatasetModalProvenanceOutputNode,
    [EProvenanceFlowchartType.TASK]: DatasetModalProvenanceTaskNode,
    [EProvenanceFlowchartType.STORAGE]: DatasetModalProvenanceStorageNode,
    [EProvenanceFlowchartType.USER]: DatasetModalProvenanceUserNode,
};

function DatasetModalProvenance({ dataset }: { dataset: IDataset | null | undefined }) {
    const { isLoading, data } = useGetDatasetProvenance(dataset?._id);
    const { fitView } = useReactFlow();
    const nodesInitialized = useNodesInitialized();

    const [focusedNode, setFocusedNode] = useState<Node<IProvenanceFlowchartNodeData> | null>(null);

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
    }, [fitView, nodesInitialized]);

    if (isLoading) {
        return <Skeleton />;
    }

    return (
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

            minZoom={0.01}
            maxZoom={4}
            onNodeMouseEnter={(data, node) => {
                setFocusedNode(node);
            }}
            onNodeMouseLeave={() => {
                setFocusedNode(null);
            }}
        >
            <DatasetModalProvenanceDetailBox focusedNode={focusedNode} />
            <Background variant={BackgroundVariant.Dots} />
        </ReactFlow>
    );
}

export default DatasetModalProvenance;
