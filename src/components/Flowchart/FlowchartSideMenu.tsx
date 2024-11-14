import {
    ENodeType,
    IEdgeData,
    INodeAppData,
    INodeData,
    INodeDatatypeData,
} from '@/components/Flowchart/Flowchart.types';
import { Box, Slide, Text } from '@chakra-ui/react';
import { useCallback, useState } from 'react';
import { Edge, Node, useOnSelectionChange, useReactFlow } from 'reactflow';
import FlowchartSideMenuApp from './FlowchartSideMenuApp';
import FlowchartSideMenuPlaygroundDatatype from './FlowchartSideMenuPlaygroundDatatype';
import FlowchartSideMenuRule from './FlowchartSideMenuRule';
import FlowchartSideMenuPipelineDatatype from './FlowchartSideMenuPipelineDatatype';
import { useGetPlayground } from '@/components/Flowchart/store/Flowchart.store.getters';

function FlowChartSideMenu() {
    const [menuOpen, setMenuOpen] = useState(false);
    const playground = useGetPlayground();
    const { setNodes, setEdges } = useReactFlow();
    const [selectedNode, setSelectedNode] = useState<Node<INodeData> | Edge<IEdgeData>>();

    const isPlayground = !!playground;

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

    const handleChange = useCallback(
        ({ nodes }: { nodes: Node[]; edges: Edge[] }) => {
            console.log({ nodes });
            if (nodes.length === 1) {
                if (nodes[0].dragging) return;
                setSelectedNode(nodes[0]);
                setMenuOpen(true);
            } else {
                if (selectedNode) return;
                setMenuOpen(false);
            }
        },
        [selectedNode]
    );

    useOnSelectionChange({
        onChange: handleChange,
    });

    if (isPlayground) {
        return (
            <Slide direction="left" in={menuOpen} style={{ zIndex: 10, width: '50vw', maxWidth: '50vw' }}>
                <Box color="white" h="100%" display="block" width="50vw" maxW="50vw" bg="gray.600">
                    {!menuOpen ? null : selectedNode?.data?.nodeType === ENodeType.APP ? (
                        <FlowchartSideMenuApp selectedNode={selectedNode as Node<INodeAppData>} onClose={onClose} />
                    ) : selectedNode?.data?.nodeType === ENodeType.DATATYPE ? (
                        <FlowchartSideMenuPlaygroundDatatype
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

    return (
        <Slide direction="left" in={menuOpen} style={{ zIndex: 10, width: '50vw', maxWidth: '50vw' }}>
            <Box color="white" h="100%" display="block" width="50vw" maxW="50vw" bg="gray.600">
                {!menuOpen ? null : selectedNode?.data?.nodeType === ENodeType.APP ? (
                    <FlowchartSideMenuRule selectedNode={selectedNode as Node<INodeAppData>} onClose={onClose} />
                ) : selectedNode?.data?.nodeType === ENodeType.DATATYPE ? (
                    <FlowchartSideMenuPipelineDatatype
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
