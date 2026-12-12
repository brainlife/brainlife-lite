import { IProv } from '@/domains/dataset/useGetDatasetProvenance';
import { BaseEdge, EdgeLabelRenderer, EdgeProps, getBezierPath, Node, useStore } from 'reactflow';
import { EProvenanceFlowchartType, IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import { Typography, useTheme } from '@mui/material';

function DatasetProvenanceGraphEdgeSimple({
    source,
    sourceX,
    sourceY,
    target,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style = {},
    markerEnd,
    selected,
    data,
}: EdgeProps) {
    const theme = useTheme();
    const [edgePath, labelX, labelY] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    });

    const allEdgesBetweenTheseTwoNodes = useStore((store) => {
        return store.edges.filter((e) => {
            const eData = e.data as IProv['edges'][0];
            return source === `${eData.from}` && target === `${eData.to}`;
        });
    });

    const allowSelect = useStore((store) => {
        const fromNodeId = data as IProv['edges'][0];
        if (fromNodeId.from === undefined) return undefined;
        const nodeFrom = store.nodeInternals.get(`${fromNodeId.from}`) as Node<IProvenanceFlowchartNodeData>;
        return nodeFrom.type !== EProvenanceFlowchartType.USER && nodeFrom.type !== EProvenanceFlowchartType.STORAGE;
    });

    return (
        <>
            <BaseEdge
                path={edgePath}
                markerEnd={markerEnd}
                interactionWidth={0}
                style={{
                    ...style,
                    pointerEvents: allowSelect ? 'all' : 'none',
                    ...(selected && { stroke: theme.palette.grey[600] }),
                }}
            />
            {allowSelect && (
                <EdgeLabelRenderer>
                    <div
                        style={{
                            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                            pointerEvents: allowSelect ? 'all' : 'none',
                            position: 'absolute',
                            transformOrigin: 'center',
                        }}
                    >
                        <Typography
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                zIndex: 999,
                                width: '40px',
                                height: '40px',
                                backgroundColor: 'background.paper',
                                borderRadius: '50%',
                                padding: '1rem',
                                color: selected ? 'gray' : 'lightgray',
                            }}
                            variant="body1"
                        >
                            {allEdgesBetweenTheseTwoNodes.length}
                        </Typography>
                    </div>
                </EdgeLabelRenderer>
            )}
        </>
    );
}

export default DatasetProvenanceGraphEdgeSimple;
