import { IProv, IProvDatasetNode, IProvOutputNode } from '@/domains/dataset/useGetDatasetProvenance';
import { Box, Typography } from '@mui/material';
import { Edge, Node, useStore } from 'reactflow';
import Datatype from '@/domains/datatype/Datatype';
import { EProvenanceFlowchartType, IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import DatasetProvenanceGraphDetailBoxFrame from './DatasetProvenanceGraphDetailBoxFrame';

/**
 * This component will only be accessible for simplified graphs. For complex graphs, the custom edges and
 * edge dialog will be unnecessary as outputs/datasets will be their own nodes
 */
function DatasetProvenanceGraphDetailBoxEdge({ edge }: { edge: IProv['edges'][0] | undefined }) {
    const datatypes = useStore((store) => {
        const allEdgesBetweenTheseNodes = store.edges.filter((e) => {
            if (edge === undefined || e.data?.from === undefined || e.data?.to === undefined) return false;
            return e.data.from === edge.from && e.data.to === edge.to;
        });

        const nodesMap = store.nodeInternals;

        const datatypes: {
            name: string;
            datatypeTags: string[];
            _id: string;
            tags: string[];
        }[] = [];

        allEdgesBetweenTheseNodes.forEach((edge) => {
            const typedEdge = edge as Edge<IProv['edges'][0]>;
            if (!typedEdge.data || typedEdge.data.from === undefined || typedEdge.data.to === undefined) return;

            const nodeTo: Node<IProvenanceFlowchartNodeData> | undefined = nodesMap.get(`${typedEdge.data.to}`);
            if (!nodeTo) return;

            if (nodeTo.type === EProvenanceFlowchartType.OUTPUT) {
                const typedNode = nodeTo.data.node as IProvOutputNode;
                datatypes.push({
                    _id: typedNode.datatype?.id || '',
                    name: typedNode.datatype?.name || '',
                    datatypeTags: typedNode.datatypeTags || [],
                    tags: typedNode.tags || [],
                });
            } else if (typedEdge.data._dataset) {
                const node: Node<IProvenanceFlowchartNodeData> | undefined = nodesMap.get(`${typedEdge.data._dataset}`);
                if (!node) return;
                const typedNode = node.data.node as IProvDatasetNode;
                datatypes.push({
                    _id: typedNode.datatype?.id || '',
                    name: typedNode.datatype?.name || '',
                    datatypeTags: typedNode.datatypeTags || [],
                    tags: typedNode.tags || [],
                });
            } else if (typedEdge.data._output) {
                const node: Node<IProvenanceFlowchartNodeData> | undefined = nodesMap.get(`${typedEdge.data._output}`);
                if (!node) return;
                const typedNode = node.data.node as IProvOutputNode;
                datatypes.push({
                    _id: typedNode.datatype?.id || '',
                    name: typedNode.datatype?.name || '',
                    datatypeTags: typedNode.datatypeTags || [],
                    tags: typedNode.tags || [],
                });
            }
        });
        return datatypes;
    });

    return (
        <DatasetProvenanceGraphDetailBoxFrame>
            <Box display="flex" sx={{ marginBottom: '1rem' }}>
                <Typography
                    variant="body2"
                    sx={{
                        fontSize: '12px',
                        backgroundColor: 'gray',
                        borderRadius: '4px',
                        padding: '0.2rem 0.4rem',
                        color: 'white',
                    }}
                    color="gray"
                >
                    Edge
                </Typography>
            </Box>

            {datatypes.length === 0 && (
                <Typography variant="body2" color="warning">
                    No info
                </Typography>
            )}
            {datatypes.map((e) => (
                <Box key={e._id} sx={{ marginBottom: '0.5rem' }}>
                    <Datatype
                        size="md"
                        name={e.name}
                        datatypeTags={e.datatypeTags}
                        useShortName={false}
                        annotations={e.tags}
                        displayMode="multi-line"
                        supportsGroupAnalysis={false}
                    />
                </Box>
            ))}
        </DatasetProvenanceGraphDetailBoxFrame>
    );
}

export default DatasetProvenanceGraphDetailBoxEdge;
