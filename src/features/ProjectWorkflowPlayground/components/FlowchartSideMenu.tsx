import {
    FlowchartNodeType,
    IEdgeData,
    INodeAppData,
    INodeData,
    INodeDatatypeData,
} from '@/components/Flowchart/Flowchart.types';
import { Box, Slide, Text } from '@chakra-ui/react';
import { useCallback, useState } from 'react';
import { Edge, Node, useOnSelectionChange, useReactFlow } from 'reactflow';
import FlowchartSideMenuApp from './FlowchartSideMenuApp';
import FlowchartSideMenuDatatype from './FlowchartSideMenuDatatype';

function FlowChartSideMenu() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { setNodes, setEdges } = useReactFlow();
    const [selectedNode, setSelectedNode] = useState<Node<INodeData> | Edge<IEdgeData>>();

    const onClose = () => {
        setNodes((nodes) => {
            const nodesList = nodes.map((node) => ({
                ...node,
                selected: false,
            }));
            return nodesList;
        });
        setEdges((edges) => {
            const edgesList = edges.map((edge) => ({
                ...edge,
                selected: false,
            }));
            return edgesList;
        });
        setMenuOpen(false);
    };

    const handleChange = useCallback(({ nodes }: { nodes: Node[]; edges: Edge[] }) => {
        if (nodes.length === 1) {
            if (nodes[0].dragging) return;
            setSelectedNode(nodes[0]);
            setMenuOpen(true);
        } else {
            setMenuOpen(false);
        }
    }, []);

    useOnSelectionChange({
        onChange: handleChange,
    });

    return (
        <Slide direction="left" in={menuOpen} style={{ zIndex: 10, width: '40vw' }}>
            <Box color="white" h="100%" display="block" width="40vw" maxW="40vw" bg="gray.600">
                {selectedNode?.type === FlowchartNodeType.AppNode ? (
                    <FlowchartSideMenuApp selectedNode={selectedNode as Node<INodeAppData>} onClose={onClose} />
                ) : selectedNode?.type === FlowchartNodeType.DatatypeNode ? (
                    <FlowchartSideMenuDatatype
                        selectedNode={selectedNode as Node<INodeDatatypeData>}
                        onClose={onClose}
                    />
                ) : (
                    <Text color="error">Unsupported selection!</Text>
                )}
            </Box>
        </Slide>
    );
}

export default FlowChartSideMenu;
