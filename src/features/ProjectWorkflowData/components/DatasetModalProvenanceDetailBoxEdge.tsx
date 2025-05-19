import Datatype from '@/components/Datatype';
import { IProv, IProvDatasetNode, IProvOutputNode } from '@/hooks/useGetDatasetProvenance';
import { Box, Heading, Text } from '@chakra-ui/react';
import { Edge, Node, useStore } from 'reactflow';
import { EProvenanceFlowchartType, IProvenanceFlowchartNodeData } from './DatasetModalProvenance.types';

/**
 * This component will only be accessible for simplified graphs. For complex graphs, the custom edges and
 * edge dialog will be unneccessary as outputs/datasets will be their own nodes
 */
function DatasetModalProvenanceDetailBoxEdge({ edge }: { edge: IProv['edges'][0] | undefined }) {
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

    const edges = useStore((store) =>
        store.edges.filter((e) => e.data?.from === edge?.from && e.data?.to === edge?.to)
    );

    return (
        <Box className="detail-box" borderColor="gray.500">
            <Heading mb="4px" size="sm" color="gray.500">
                Edge
            </Heading>
            {/* <Text whiteSpace="pre-wrap">{JSON.stringify(edges, null, 4)}</Text> */}
            {datatypes.length === 0 && <Text color="warning">No info</Text>}
            {datatypes.map((e) => (
                <Datatype
                    noOfLines={10}
                    name={e.name}
                    datatypeTags={e.datatypeTags}
                    key={e._id}
                    useShortName={false}
                    tags={e.tags}
                    supportsJupyterNotebook={false}
                />
            ))}
        </Box>
    );
}

export default DatasetModalProvenanceDetailBoxEdge;
