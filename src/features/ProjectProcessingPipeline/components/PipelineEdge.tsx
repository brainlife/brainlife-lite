import { IEdgeData } from '@/components/Flowchart/Flowchart.types';
import { Tooltip } from '@mui/material';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BaseEdge, EdgeLabelRenderer, type EdgeProps } from 'reactflow';

const STUB_LENGTH = 56;
const INDICATOR_GAP = 72;
/** Corner radius for orthogonal routes — large enough to read as smooth at pipeline zoom */
const EDGE_CORNER_RADIUS = 36;

function buildRoundedOrthogonalPath(points: { x: number; y: number }[], radius: number): string {
    if (points.length < 2) return '';
    if (points.length === 2) {
        return `M ${points[0].x},${points[0].y} L ${points[1].x},${points[1].y}`;
    }

    let path = `M ${points[0].x},${points[0].y}`;
    for (let index = 1; index < points.length - 1; index++) {
        const previous = points[index - 1];
        const current = points[index];
        const next = points[index + 1];
        const incomingX = current.x - previous.x;
        const incomingY = current.y - previous.y;
        const outgoingX = next.x - current.x;
        const outgoingY = next.y - current.y;
        const incomingLength = Math.hypot(incomingX, incomingY);
        const outgoingLength = Math.hypot(outgoingX, outgoingY);
        if (incomingLength < 1 || outgoingLength < 1) {
            path += ` L ${current.x},${current.y}`;
            continue;
        }
        const cornerRadius = Math.min(radius, incomingLength / 2, outgoingLength / 2);
        const beforeX = current.x - (incomingX / incomingLength) * cornerRadius;
        const beforeY = current.y - (incomingY / incomingLength) * cornerRadius;
        const afterX = current.x + (outgoingX / outgoingLength) * cornerRadius;
        const afterY = current.y + (outgoingY / outgoingLength) * cornerRadius;
        path += ` L ${beforeX},${beforeY} Q ${current.x},${current.y} ${afterX},${afterY}`;
    }
    const last = points[points.length - 1];
    path += ` L ${last.x},${last.y}`;
    return path;
}

function buildOrthogonalPoints(
    sourceX: number,
    sourceY: number,
    targetX: number,
    targetY: number,
    bendPoints: { x: number; y: number }[]
): { x: number; y: number }[] {
    if (bendPoints.length === 0) {
        return [
            { x: sourceX, y: sourceY },
            { x: sourceX + (targetX - sourceX) / 2, y: sourceY },
            { x: sourceX + (targetX - sourceX) / 2, y: targetY },
            { x: targetX, y: targetY },
        ];
    }
    return [{ x: sourceX, y: sourceY }, ...bendPoints, { x: targetX, y: targetY }];
}

/** Point at `ratio` (0–1) along the polyline — keeps labels on the drawn edge. */
function pointAlongPolyline(points: { x: number; y: number }[], ratio: number): { x: number; y: number } {
    if (points.length === 0) return { x: 0, y: 0 };
    if (points.length === 1) return points[0];

    let totalLength = 0;
    const segmentLengths: number[] = [];
    for (let index = 0; index < points.length - 1; index++) {
        const length = Math.hypot(points[index + 1].x - points[index].x, points[index + 1].y - points[index].y);
        segmentLengths.push(length);
        totalLength += length;
    }
    if (totalLength < 1) return points[Math.floor(points.length / 2)];

    let remaining = totalLength * Math.min(1, Math.max(0, ratio));
    for (let index = 0; index < segmentLengths.length; index++) {
        const segmentLength = segmentLengths[index];
        if (remaining <= segmentLength || index === segmentLengths.length - 1) {
            const t = segmentLength < 1 ? 0 : remaining / segmentLength;
            return {
                x: points[index].x + (points[index + 1].x - points[index].x) * t,
                y: points[index].y + (points[index + 1].y - points[index].y) * t,
            };
        }
        remaining -= segmentLength;
    }
    return points[points.length - 1];
}

function LongSpanIndicator({
    x,
    y,
    align,
    edgeColor,
    partnerLabel,
    layerSpan,
    isRevealed,
    onToggle,
}: {
    x: number;
    y: number;
    align: 'source' | 'target';
    edgeColor: string;
    partnerLabel: string;
    layerSpan: number;
    isRevealed: boolean;
    onToggle?: () => void;
}) {
    const Icon = align === 'source' ? ArrowRight : ArrowLeft;
    const directionWord = align === 'source' ? 'to' : 'from';
    const skipped = Math.max(0, layerSpan - 1);

    return (
        <div
            style={{
                position: 'absolute',
                pointerEvents: 'all',
                transform:
                    align === 'source'
                        ? `translate(0, -50%) translate(${x}px,${y}px)`
                        : `translate(-100%, -50%) translate(${x}px,${y}px)`,
                zIndex: 10,
            }}
            className="nodrag nopan"
        >
            <Tooltip
                title={
                    isRevealed
                        ? `Click to hide connection ${directionWord} ${partnerLabel}`
                        : `Connects ${directionWord} ${partnerLabel} (skips ${skipped} layer${skipped === 1 ? '' : 's'}) — click to show`
                }
                placement="top"
            >
                <button
                    type="button"
                    aria-label={
                        isRevealed
                            ? `Hide connection ${directionWord} ${partnerLabel}`
                            : `Show connection ${directionWord} ${partnerLabel}`
                    }
                    onClick={(event) => {
                        event.stopPropagation();
                        onToggle?.();
                    }}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        backgroundColor: isRevealed ? edgeColor : 'white',
                        color: isRevealed ? 'white' : edgeColor,
                        border: `2px solid ${edgeColor}`,
                        borderRadius: '9999px',
                        padding: '0.3rem 0.75rem',
                        fontSize: '1.1rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.12)',
                        whiteSpace: 'nowrap',
                        maxWidth: 280,
                    }}
                >
                    <Icon size={18} />
                    <span
                        style={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            maxWidth: 180,
                        }}
                    >
                        {partnerLabel}
                    </span>
                </button>
            </Tooltip>
        </div>
    );
}

/**
 * Pipeline edges. Uses ELK orthogonal bend points so routes stay clear of nodes.
 * Long-span edges collapse to indicators at both endpoints until revealed.
 */
function PipelineEdge({ id, sourceX, sourceY, targetX, targetY, style = {}, markerEnd, data }: EdgeProps<IEdgeData>) {
    const bendPoints = data?.bendPoints ?? [];
    const pathPoints = buildOrthogonalPoints(sourceX, sourceY, targetX, targetY, bendPoints);
    const edgePath = buildRoundedOrthogonalPath(pathPoints, EDGE_CORNER_RADIUS);

    const isInactive = !!data?.inactive;
    const edgeColor = isInactive ? '#9e9e9e' : typeof style.stroke === 'string' ? style.stroke : '#9e9e9e';
    const showLinkCount = (data?.linkCount ?? 0) > 1;
    const isLongSpan = !!data?.longSpan;
    const isRevealed = !!data?.revealed;
    const layerSpan = data?.layerSpan ?? 0;
    const showPath = !isLongSpan || isRevealed;
    const sourceLabel = data?.sourceLabel || 'automation';
    const targetLabel = data?.targetLabel || 'automation';

    // Geometric midpoint of source/target often sits off orthogonal routes; use path midpoint
    const labelPoint = pointAlongPolyline(pathPoints, 0.5);
    const sourceStubPath = `M ${sourceX},${sourceY} L ${sourceX + STUB_LENGTH},${sourceY}`;
    const targetStubPath = `M ${targetX - STUB_LENGTH},${targetY} L ${targetX},${targetY}`;
    const edgeStyle = {
        ...style,
        stroke: edgeColor,
        strokeWidth: isInactive ? 2 : typeof style.strokeWidth === 'number' ? style.strokeWidth : 2.75,
        // Prefer caller opacity (e.g. hover fade); otherwise mute inactive edges
        opacity: typeof style.opacity === 'number' ? style.opacity : isInactive ? 0.65 : 0.9,
        strokeDasharray: isInactive ? '8 6' : style.strokeDasharray,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
    };

    return (
        <>
            {showPath ? (
                <BaseEdge id={id} path={edgePath} markerEnd={markerEnd} style={edgeStyle} />
            ) : (
                <>
                    <BaseEdge
                        id={`${id}:source-stub`}
                        path={sourceStubPath}
                        style={{
                            ...edgeStyle,
                            strokeDasharray: '6 6',
                            opacity: 0.75,
                        }}
                    />
                    <BaseEdge
                        id={`${id}:target-stub`}
                        path={targetStubPath}
                        style={{
                            ...edgeStyle,
                            strokeDasharray: '6 6',
                            opacity: 0.75,
                        }}
                    />
                </>
            )}

            <EdgeLabelRenderer>
                {isLongSpan && (
                    <>
                        <LongSpanIndicator
                            x={sourceX + INDICATOR_GAP}
                            y={sourceY}
                            align="source"
                            edgeColor={edgeColor}
                            partnerLabel={targetLabel}
                            layerSpan={layerSpan}
                            isRevealed={isRevealed}
                            onToggle={data?.onToggleLongSpan}
                        />
                        <LongSpanIndicator
                            x={targetX - INDICATOR_GAP}
                            y={targetY}
                            align="target"
                            edgeColor={edgeColor}
                            partnerLabel={sourceLabel}
                            layerSpan={layerSpan}
                            isRevealed={isRevealed}
                            onToggle={data?.onToggleLongSpan}
                        />
                    </>
                )}
                {showLinkCount && showPath && (
                    <div
                        style={{
                            position: 'absolute',
                            pointerEvents: 'none',
                            transform: `translate(-50%, -50%) translate(${labelPoint.x}px,${labelPoint.y}px)`,
                            backgroundColor: 'white',
                            border: `2px solid ${edgeColor}`,
                            borderRadius: '9999px',
                            padding: '0.3rem 0.9rem',
                            fontSize: '1.4rem',
                            fontWeight: 600,
                            color: edgeColor,
                            whiteSpace: 'nowrap',
                            zIndex: 5,
                            opacity: isInactive ? 0.7 : 1,
                        }}
                        className="nodrag nopan"
                    >
                        {data?.linkCount} connections
                    </div>
                )}
            </EdgeLabelRenderer>
        </>
    );
}

export default PipelineEdge;
