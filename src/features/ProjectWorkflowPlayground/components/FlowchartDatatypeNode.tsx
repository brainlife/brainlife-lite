import { IEdgeData, INodeDatatypeData } from '@/features/ProjectWorkflowPlayground/ProjectWorkflow.types';
import { useEffect, useMemo } from 'react';
import { Handle, NodeProps, Position, useEdges, useUpdateNodeInternals } from 'reactflow';
import FlowchartDatatype from './FlowchartDatatype';
import './FlowchartNode.styles.css';

function FlowchartDatatypeNode(props: NodeProps<INodeDatatypeData>) {
    const updateNodeInternals = useUpdateNodeInternals();
    const edges = useEdges<IEdgeData>();

    const hasInputs = useMemo(() => {
        return edges.some((edge) => edge.target === props.id);
    }, [edges, props.id]);

    const hasOutputs = useMemo(() => {
        return edges.some((edge) => edge.source === props.id);
    }, [edges, props.id]);

    useEffect(() => {
        updateNodeInternals(props.id);
    }, [hasInputs, hasOutputs, props.id, updateNodeInternals]);

    // if (showZoomedOutView) {
    //     return <>zoomed out</>;
    // }

    return (
        <>
            <Handle
                style={{ zIndex: 99, display: hasInputs ? 'initial' : 'none' }}
                type="target"
                id={`${props.id}-input`}
                position={Position.Left}
            />
            <FlowchartDatatype {...props} />
            <Handle
                style={{ zIndex: 99, display: hasOutputs ? 'initial' : 'none' }}
                type="source"
                id={`${props.id}-output`}
                position={Position.Right}
            />
        </>
    );
}

export default FlowchartDatatypeNode;
