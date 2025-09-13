import ExpandableTextChakra from '@/components/ExpandableTextChakra';
import { INodeAppData } from '@/components/Flowchart/Flowchart.types';
import { useGetPrimaryTasksForAppIdentifier } from '@/components/Flowchart/store/Flowchart.store.getters';
import { appQueries } from '@/hooks/appQueries';
import { CloseIcon } from '@chakra-ui/icons';
import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Badge,
    Box,
    Card,
    Divider,
    Heading,
    IconButton,
    Skeleton,
    Text,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Node } from 'reactflow';
import useTasksWebsocket from '../../features/ProjectProcessingPlayground/hooks/useTasksWebsocket';
import DisplayAppConfigsChakra from '../DisplayAppConfigsChakra';
import DisplayAppInputsOutputs from '../DisplayAppInputsOutputs';
import './FlowchartSideMenuApp.styles.css';
import FlowchartSideMenuAppTask from './FlowchartSideMenuAppTask';
import FlowchartSideMenuSelectTask from './FlowchartSideMenuSelectTask';

function FlowchartSideMenuApp({ onClose, selectedNode }: { selectedNode: Node<INodeAppData>; onClose: () => void }) {
    const { data: app, isLoading, isError } = useQuery(appQueries.detail(selectedNode.data.appId));
    const tasks = useGetPrimaryTasksForAppIdentifier(selectedNode.data.appRuleIdentifier);

    const [selectedTaskIndex, setSelectedTaskIndex] = useState(0);

    useEffect(() => {
        setSelectedTaskIndex(0);
    }, [selectedNode]);

    const selectedTask = tasks[selectedTaskIndex];
    useTasksWebsocket(selectedTask?.instance_id);

    if (isLoading) {
        return <Skeleton w="100%" h="calc(100̦vh - 30px)" />;
    }

    if (isError) {
        return (
            <Text fontSize="sm" color="red.200">
                There was an error. Please refresh the page.
            </Text>
        );
    }

    return (
        <Box
            height="100vh"
            maxH="100vh"
            display="flex"
            flexDirection="column"
            p="4"
            overflowY="auto"
            className="flowchart-sidemenu-scrollbar"
        >
            <Box display="flex" justifyContent="space-between">
                <Box width="100%">
                    <Heading size="sm" mb="1" color="white" whiteSpace="break-spaces">
                        {app?.name || ''}
                        {app?.github && <Badge ml="2">{app.github}</Badge>}
                        {app?.github_branch && <Badge ml="2">{app.github_branch}</Badge>}
                    </Heading>
                    <ExpandableTextChakra
                        noOfLines={1}
                        showMoreColor="secondary.200"
                        text={<Text fontSize="sm">{app?.desc_override || app?.desc || 'No description'}</Text>}
                    />
                </Box>
                <IconButton onClick={onClose} size="xs" colorScheme="red" aria-label="close">
                    <CloseIcon />
                </IconButton>
            </Box>
            <Box mt="2" borderRadius="xl">
                <Card variant="outline" my="0" mb="2" borderTop="0px" borderBottom="0px" p="2" borderRadius="md">
                    <Box display="block">
                        <Accordion allowMultiple defaultIndex={[0]}>
                            <AccordionItem borderColor="transparent">
                                <h2>
                                    <AccordionButton py="1">
                                        <Heading fontWeight="bold" fontSize="0.8rem" textTransform="uppercase">
                                            Inputs & Outputs
                                        </Heading>
                                        <AccordionIcon marginLeft="auto" />
                                    </AccordionButton>
                                </h2>
                                <AccordionPanel p="0" px="2" bgColor="gray.100">
                                    <DisplayAppInputsOutputs app={app} />
                                </AccordionPanel>
                            </AccordionItem>
                            <AccordionItem>
                                <h2>
                                    <AccordionButton py="1">
                                        <Heading fontWeight="bold" fontSize="0.8rem" textTransform="uppercase">
                                            App Configs
                                        </Heading>
                                        <AccordionIcon marginLeft="auto" />
                                    </AccordionButton>
                                </h2>
                                <AccordionPanel p="0" px="2" bgColor="gray.100">
                                    <DisplayAppConfigsChakra
                                        showAdvanced={false}
                                        newConfig={selectedNode?.data.config}
                                        originalConfig={app?.config}
                                    />
                                </AccordionPanel>
                            </AccordionItem>
                            <AccordionItem borderBottom="0px">
                                <AccordionButton py="1">
                                    <Heading fontWeight="bold" fontSize="0.8rem" textTransform="uppercase">
                                        Advanced App Configs
                                    </Heading>
                                    <AccordionIcon marginLeft="auto" />
                                </AccordionButton>
                                <AccordionPanel p="0" px="2" bgColor="gray.100">
                                    <DisplayAppConfigsChakra
                                        showAdvanced={true}
                                        newConfig={selectedNode.data.config}
                                        originalConfig={app?.config}
                                    />
                                </AccordionPanel>
                            </AccordionItem>
                        </Accordion>
                    </Box>
                </Card>
            </Box>
            <Box bgColor="white" borderRadius="md" p="4" flexGrow="1" mt="2">
                {tasks.length === 0 && <Text color="warning">No tasks found.</Text>}
                {selectedTask && (
                    <>
                        <FlowchartSideMenuSelectTask
                            tasks={tasks}
                            selectedTask={selectedTask}
                            onChange={(task) => {
                                const newIndex = tasks.findIndex((t) => t._id === task?._id) || 0;
                                setSelectedTaskIndex(newIndex);
                            }}
                        />

                        <Divider my="4" />

                        <FlowchartSideMenuAppTask {...selectedTask} />
                    </>
                )}
            </Box>
        </Box>
    );
}

export default FlowchartSideMenuApp;
