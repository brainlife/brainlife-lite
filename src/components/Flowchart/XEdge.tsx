import { Tooltip } from '@mui/material';
import { XIcon } from 'lucide-react';
import { BaseEdge, EdgeLabelRenderer, getBezierPath, type EdgeProps } from 'reactflow';

function XEdge({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style = {},
    markerEnd,
}: EdgeProps) {
    const [edgePath, labelX, labelY] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    });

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
                    }}
                >
                    <Tooltip title="This output will not be stored" placement="top">
                        <XIcon size={60} color="var(--mui-palette-secondary-dark)" />
                    </Tooltip>
                </div>
            </EdgeLabelRenderer>
        </>
    );
}

export default XEdge;
