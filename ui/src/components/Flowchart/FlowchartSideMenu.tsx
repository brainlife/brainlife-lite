import { CloseIcon } from '@chakra-ui/icons';
import { Box, Button, Checkbox, Heading, IconButton, Input, Slide, Tab, TabList, Tabs } from '@chakra-ui/react';
import { useState } from 'react';
import { Edge, Node, useOnSelectionChange, useReactFlow } from 'reactflow';

function FlowChartSideMenu() {
    const [menuOpen, setMenuOpen] = useState(false);
    const reactFlowInstance = useReactFlow();

    const [selectedNode, setSelectedNode] = useState<Node | Edge>();

    useOnSelectionChange({
        onChange: ({ nodes, edges }) => {
            console.log({ nodes, edges });
            if (nodes.length > 0) {
                setSelectedNode(nodes[0]);
                setMenuOpen(true);
            } else if (edges.length > 0) {
                setSelectedNode(edges[0]);
                setMenuOpen(true);
            } else {
                setMenuOpen(false);
            }
        },
    });

    return (
        <Slide direction="right" in={menuOpen} style={{ zIndex: 10, width: '440px' }}>
            <Box color="white" h="100%" display="block" width="440px" maxW="440px" bg="primary.500" p="4">
                <Box display="flex" justifyContent="space-between">
                    <Box width="100%">
                        <Heading size="md" color="white">
                            {selectedNode?.data?.name || selectedNode?.id}
                        </Heading>
                    </Box>
                    <Box>
                        <IconButton
                            onClick={() => {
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
                            }}
                            size="xs"
                            colorScheme="red"
                            aria-label="close"
                        >
                            <CloseIcon />
                        </IconButton>
                    </Box>
                </Box>
                <Box bgColor="white" borderRadius="md" p="4" mt="2">
                    <Tabs colorScheme="primary" variant="enclosed">
                        <TabList color="primary">
                            <Tab>Overview</Tab>
                            <Tab>Configure</Tab>
                            <Tab>Inputs</Tab>
                            <Tab>Outputs</Tab>
                        </TabList>
                    </Tabs>
                    <Box pt="4">
                        <Button colorScheme="blue" w="100%">
                            Connect new app
                        </Button>
                    </Box>
                    <Box mt="4">
                        <Input color="black" bgColor="white" placeholder="Some data here" />
                    </Box>
                    <Box mt="4">
                        <Input color="black" bgColor="white" placeholder="more data here" />
                    </Box>
                    <Box mt="4">
                        <Input color="black" bgColor="white" placeholder="even data here" />
                    </Box>
                    <Box mt="4">
                        <Checkbox size="lg">Check this out</Checkbox>
                    </Box>
                    <Box>
                        // TODO show summary of the data processed by this app
                        <br />
                        // TODO show the status of various data objects in this app
                        <br />
                        // TODO show the actions you can perform
                    </Box>
                </Box>
            </Box>
        </Slide>
    );
}

export default FlowChartSideMenu;
