import { Tooltip } from '@mui/material';
import { XIcon } from 'lucide-react';
import { BaseEdge, EdgeLabelRenderer, getBezierPath, type EdgeProps } from 'reactflow';
import { IEdgeData } from './Flowchart.types';

function XEdge({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style = {},
    markerEnd,
    data,
}: EdgeProps<IEdgeData>) {
    const [edgePath, labelX, labelY] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    });

    const tooltip = data?.tooltip ?? 'This output will not be stored';
    const iconColor = data?.inactive ? '#9e9e9e' : 'var(--mui-palette-secondary-dark)';

    return (
        <>
            <BaseEdge path={edgePath} markerEnd={markerEnd} style={{ ...style }} />
            <EdgeLabelRenderer>
                <div
                    style={{
                        position: 'absolute',
                        pointerEvents: 'all',
                        transformOrigin: 'center',
                        transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                        backgroundColor: 'white',
                        borderRadius: '50%',
                        padding: '0.5rem',
                        opacity: data?.inactive ? 0.75 : 1,
                    }}
                >
                    <Tooltip title={tooltip} placement="top">
                        <XIcon size={60} color={iconColor} />
                    </Tooltip>
                </div>
            </EdgeLabelRenderer>
        </>
    );
}

export default XEdge;
