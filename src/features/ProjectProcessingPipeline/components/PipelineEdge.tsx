import { Chip, Tooltip } from '@mui/material';
import { BaseEdge, EdgeLabelRenderer, type EdgeProps } from 'reactflow';
import type { IPipelineEdgeData } from '../pipeline.types';
import { buildOrthogonalPoints, buildRoundedOrthogonalPath, pointAlongPolyline } from './PipelineEdge.helpers';

/** Corner radius for orthogonal routes — large enough to read as smooth at pipeline zoom */
const EDGE_CORNER_RADIUS = 36;

function EdgeStatusChip({ edgeColor, label, title }: { edgeColor: string; label: string; title: string }) {
    return (
        <Tooltip title={title}>
            <Chip
                className="nodrag nopan"
                label={label}
                variant="outlined"
                sx={{
                    backgroundColor: 'background.paper',
                    borderColor: edgeColor,
                    borderWidth: 2,
                    color: edgeColor,
                    fontWeight: 600,
                    fontSize: '1.1rem',
                    opacity: 0.9,
                    pointerEvents: 'all',
                    flexShrink: 0,
                }}
            />
        </Tooltip>
    );
}

/** Pipeline edges. Uses ELK orthogonal bend points so routes stay clear of nodes. */
function PipelineEdge({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    style = {},
    markerEnd,
    data,
}: EdgeProps<IPipelineEdgeData>) {
    const bendPoints = data?.bendPoints ?? [];
    const pathPoints = buildOrthogonalPoints(sourceX, sourceY, targetX, targetY, bendPoints);
    const edgePath = buildRoundedOrthogonalPath(pathPoints, EDGE_CORNER_RADIUS);

    const activeRuleCount = data?.activeRuleCount ?? 0;
    const ruleCount = data?.ruleCount ?? 0;
    const liveConnectionCount = data?.liveConnectionCount ?? 0;
    const connectionCount = data?.connectionCount ?? 0;
    const hasLiveConnection = liveConnectionCount > 0;

    const edgeColor = hasLiveConnection ? (typeof style.stroke === 'string' ? style.stroke : '#1565c0') : '#9e9e9e';

    // Geometric midpoint of source/target often sits off orthogonal routes; use path midpoint
    const labelPoint = pointAlongPolyline(pathPoints, 0.5);
    const edgeStyle = {
        ...style,
        stroke: edgeColor,
        strokeWidth: hasLiveConnection ? (typeof style.strokeWidth === 'number' ? style.strokeWidth : 2.75) : 2,
        // Prefer caller opacity (e.g. hover fade); otherwise mute edges with no live connections
        opacity: typeof style.opacity === 'number' ? style.opacity : hasLiveConnection ? 0.9 : 0.65,
        strokeDasharray: hasLiveConnection ? style.strokeDasharray : '8 6',
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
    };

    return (
        <>
            <BaseEdge id={id} path={edgePath} markerEnd={markerEnd} style={edgeStyle} />

            <EdgeLabelRenderer>
                <div
                    style={{
                        position: 'absolute',
                        transform: `translate(-50%, -50%) translate(${labelPoint.x}px,${labelPoint.y}px)`,
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8,
                        zIndex: 5,
                        pointerEvents: 'none',
                    }}
                    className="nodrag nopan"
                >
                    <EdgeStatusChip
                        edgeColor={edgeColor}
                        label={`${activeRuleCount}/${ruleCount} active`}
                        title={`${activeRuleCount} of ${ruleCount} participating automation${ruleCount === 1 ? '' : 's'} are active`}
                    />
                    <EdgeStatusChip
                        edgeColor={edgeColor}
                        label={`${liveConnectionCount}/${connectionCount} live`}
                        title={`${liveConnectionCount} of ${connectionCount} datatype connection${connectionCount === 1 ? '' : 's'} can carry data`}
                    />
                </div>
            </EdgeLabelRenderer>
        </>
    );
}

export default PipelineEdge;
