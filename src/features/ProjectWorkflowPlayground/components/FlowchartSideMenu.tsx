import { Box, Slide, Text } from '@chakra-ui/react';
import { useCallback, useState } from 'react';
import { Edge, Node, useOnSelectionChange, useReactFlow } from 'reactflow';
import { ENodeType, IEdgeData, INodeAppData, INodeData, INodeDatatypeData } from '../ProjectWorkflow.types';
import FlowchartSideMenuApp from './FlowchartSideMenuApp';
import FlowchartSideMenuDatatype from './FlowchartSideMenuDatatype';
import FlowchartSideMenuEdge from './FlowchartSideMenuEdge';

function FlowChartSideMenu() {
    const [menuOpen, setMenuOpen] = useState(false);
    const reactFlowInstance = useReactFlow();

    const [selectedNode, setSelectedNode] = useState<Node<INodeData> | Edge<IEdgeData>>();

    const onClose = () => {
        reactFlowInstance.setNodes((nodes) => {
            const nodesList = nodes.map((node) => ({
                ...node,
                selected: false,
            }));
            return nodesList;
        });
        reactFlowInstance.setEdges((edges) => {
            const edgesList = edges.map((edge) => ({
                ...edge,
                selected: false,
            }));
            return edgesList;
        });
        setMenuOpen(false);
    };

    const handleChange = useCallback(({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) => {
        if (nodes.length > 0) {
            setSelectedNode(nodes[0]);
            setMenuOpen(true);
        } else if (edges.length > 0) {
            setSelectedNode(edges[0]);
            setMenuOpen(true);
        } else {
            setMenuOpen(false);
        }
    }, []);

    useOnSelectionChange({
        onChange: handleChange,
    });

    return (
        <Slide direction="right" in={menuOpen} style={{ zIndex: 10, width: '40vw' }}>
            <Box color="white" h="100%" display="block" width="40vw" maxW="40vw" bg="primary.400" p="4">
                {selectedNode?.data?.nodeType === ENodeType.APP ? (
                    <FlowchartSideMenuApp selectedNode={selectedNode as Node<INodeAppData>} onClose={onClose} />
                ) : selectedNode?.data?.nodeType === ENodeType.DATATYPE ? (
                    <FlowchartSideMenuDatatype
                        selectedNode={selectedNode as Node<INodeDatatypeData>}
                        onClose={onClose}
                    />
                ) : selectedNode?.data?.nodeType === ENodeType.EDGE ? (
                    <FlowchartSideMenuEdge selectedNode={selectedNode as Edge<IEdgeData>} onClose={onClose} />
                ) : (
                    <Text color="error">Unsupported selection!</Text>
                )}
            </Box>
        </Slide>
    );
}

export default FlowChartSideMenu;
