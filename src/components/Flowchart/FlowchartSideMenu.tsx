import {
    ENodeType,
    IEdgeData,
    INodeAppData,
    INodeData,
    INodeDatatypeData,
} from '@/components/Flowchart/Flowchart.types';
import { Box, Slide, Text } from '@chakra-ui/react';
import { useCallback, useEffect, useState } from 'react';
import { Edge, Node, useOnSelectionChange, useReactFlow } from 'reactflow';
import FlowchartSideMenuApp from './FlowchartSideMenuApp';
import FlowchartSideMenuPlaygroundDatatype from './FlowchartSideMenuPlaygroundDatatype';
import FlowchartSideMenuRule from './FlowchartSideMenuRule';
import FlowchartSideMenuPipelineDatatype from './FlowchartSideMenuPipelineDatatype';
import { useGetPlayground } from '@/components/Flowchart/store/Flowchart.store.getters';
import usePipelineSidePanelState from '@/features/ProjectPipeline/hooks/usePipelineSidePanelState';
import { useFocusNode } from './store/Flowchart.store.actions';
import usePlaygroundSidePanelState from '@/features/ProjectPlayground/hooks/usePlaygroundSidePanelState';

function FlowChartSideMenu() {
    const [menuOpen, setMenuOpen] = useState(false);
    const playground = useGetPlayground();
    const { setNodes, setEdges } = useReactFlow();
    const [selectedNode, setSelectedNode] = useState<Node<INodeData> | Edge<IEdgeData>>();
    const { open: openPipeline, selectedItem: selectedItemPipeline } = usePipelineSidePanelState();
    const { open: openPlayground, selectedItem: selectedItemPlayground } = usePlaygroundSidePanelState();
    const focusNode = useFocusNode();
    const { fitView, setCenter } = useReactFlow();

    const isPlayground = !!playground;

    const onClose = useCallback(() => {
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
    }, [setEdges, setNodes]);

    useEffect(() => {
        if (!selectedItemPipeline && !selectedItemPlayground) {
            setTimeout(() => {
                fitView({
                    maxZoom: 1,
                    duration: 500,
                    padding: 0.3,
                });
            }, 300);

            onClose();
        }
    }, [fitView, onClose, selectedItemPipeline, selectedItemPlayground, setCenter]);

    const handleChange = useCallback(
        ({ nodes }: { nodes: Node[]; edges: Edge[] }) => {
            if (nodes.length === 1) {
                if (nodes[0].dragging) return;

                if (isPlayground) {
                    console.log('openPlayground', nodes[0]);
                    if (nodes[0].data.nodeType === ENodeType.APP) {
                        openPlayground({
                            id: nodes[0].data.appId,
                            type: 'task',
                        });
                    } else {
                        openPlayground({
                            id: nodes[0].data.datatypeId,
                            type: 'datatype',
                        });
                    }
                } else {
                    if (nodes[0].data.nodeType === ENodeType.APP) {
                        openPipeline({
                            id: nodes[0].id,
                            type: 'rule',
                        });
                    } else {
                        openPipeline({
                            id: nodes[0].data.datatypeId,
                            type: 'datatype',
                        });
                    }
                }

                setTimeout(() => {
                    focusNode(nodes[0].id);
                }, 200);

                // setSelectedNode(nodes[0]);
                // setMenuOpen(true);
            } else {
                if (selectedNode) return;
                setMenuOpen(false);
            }
        },
        [focusNode, isPlayground, openPipeline, openPlayground, selectedNode]
    );

    useOnSelectionChange({
        onChange: handleChange,
    });

    if (isPlayground) {
        return (
            <Slide direction="right" in={menuOpen} style={{ zIndex: 10, width: '50vw', maxWidth: '50vw' }}>
                <Box color="white" h="100%" display="block" width="50vw" maxW="50vw" bg="primary.main">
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
        <Slide direction="right" in={menuOpen} style={{ zIndex: 10, width: '50vw', maxWidth: '50vw' }}>
            <Box color="white" h="100%" display="block" width="50vw" maxW="50vw" bg="primary.main">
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
