import { IProv } from '@/hooks/useGetDatasetProvenance';
import { Text } from '@chakra-ui/react';
import { BaseEdge, EdgeLabelRenderer, EdgeProps, getBezierPath, Node, useStore } from 'reactflow';
import { EProvenanceFlowchartType, IProvenanceFlowchartNodeData } from './DatasetModalProvenance.types';

function DatasetModalProvenanceSimpleGraphEdge({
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
                style={{ ...style, pointerEvents: allowSelect ? 'all' : 'none' }}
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
                        <Text
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            width="150px"
                            height="150px"
                            bgColor="white"
                            borderRadius="50%"
                            padding="1rem"
                            fontSize="7rem"
                            color={selected ? 'gray.600' : 'gray.400'}
                        >
                            {allEdgesBetweenTheseTwoNodes.length}
                        </Text>
                    </div>
                </EdgeLabelRenderer>
            )}
        </>
    );
}

export default DatasetModalProvenanceSimpleGraphEdge;
