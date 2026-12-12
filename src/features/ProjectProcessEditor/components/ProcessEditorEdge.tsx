import { PROCESS_EDITOR_APP_NODE_TYPE } from '@/features/ProjectProcessEditor/hooks/useProcessEditorGraph.defs';
import {
    buildOrthogonalPoints,
    buildRoundedOrthogonalPath,
    pointAlongPolyline,
} from '@/features/ProjectProcessingPipeline/components/PipelineEdge.helpers';
import { ETaskStatus } from '@/domains/instance/Instance.model';
import { formatDatatypeToShortName } from '@/domains/datatype/Datatype.helpers';
import { Chip } from '@mui/material';
import { BaseEdge, EdgeLabelRenderer, type EdgeProps, useStore } from 'reactflow';
import type {
    IProcessEditorAppNodeData,
    IProcessEditorDataNodeData,
    IProcessEditorEdgeData,
} from '../processEditor.types';

const EDGE_CORNER_RADIUS = 28;

function ProcessEditorEdge({
    id,
    source,
    target,
    sourceX,
    sourceY,
    targetX,
    targetY,
    style = {},
    markerEnd,
    data,
}: EdgeProps<IProcessEditorEdgeData>) {
    const sourceStatus = useStore((store) => {
        const node = store.nodeInternals.get(source);
        if (!node) return false;
        const status =
            node.type === PROCESS_EDITOR_APP_NODE_TYPE
                ? (node.data as IProcessEditorAppNodeData).task.status
                : (node.data as IProcessEditorDataNodeData).producerStatus;
        return status;
    });
    const targetIsArchived = useStore((store) => {
        const node = store.nodeInternals.get(target);
        if (!node) return false;
        return (node.data as IProcessEditorDataNodeData).isArchived;
    });

    const bendPoints = data?.bendPoints ?? [];
    const pathPoints = buildOrthogonalPoints(sourceX, sourceY, targetX, targetY, bendPoints);
    const edgePath = buildRoundedOrthogonalPath(pathPoints, EDGE_CORNER_RADIUS);
    const edgeColor = data?.color || (typeof style.stroke === 'string' ? style.stroke : '#90caf9');
    const labelPoint = pointAlongPolyline(pathPoints, 0.5);
    const datatypeLabel = data?.datatypeName ? formatDatatypeToShortName(data.datatypeName) : undefined;

    const sourceFailed = sourceStatus === ETaskStatus.FAILED;

    return (
        <>
            <BaseEdge
                id={id}
                path={edgePath}
                markerEnd={markerEnd}
                style={{
                    ...style,
                    stroke: sourceFailed ? 'red' : edgeColor,
                    strokeWidth: typeof style.strokeWidth === 'number' ? style.strokeWidth : 2,
                    opacity: typeof style.opacity === 'number' ? style.opacity : targetIsArchived ? 1 : 0.4,
                    strokeDasharray: sourceFailed ? '8 6' : style.strokeDasharray,
                    strokeLinecap: 'round',
                    strokeLinejoin: 'round',
                }}
            />
            {datatypeLabel ? (
                <EdgeLabelRenderer>
                    <div
                        style={{
                            position: 'absolute',
                            transform: `translate(-50%, -50%) translate(${labelPoint.x}px,${labelPoint.y}px)`,
                            zIndex: 5,
                            pointerEvents: 'none',
                        }}
                        className="nodrag nopan"
                    >
                        <Chip
                            label={datatypeLabel}
                            size="small"
                            sx={{
                                backgroundColor: 'background.paper',
                                borderColor: edgeColor,
                                borderWidth: 1.5,
                                borderStyle: 'solid',
                                color: edgeColor,
                                fontWeight: 600,
                                fontSize: 'caption.fontSize',
                                height: 22,
                                opacity: 0.95,
                            }}
                        />
                    </div>
                </EdgeLabelRenderer>
            ) : null}
        </>
    );
}

export default ProcessEditorEdge;
