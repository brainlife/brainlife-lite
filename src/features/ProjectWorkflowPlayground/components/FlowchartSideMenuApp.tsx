import ExpandableText from '@/components/ExpandableText';
import useGetAppById from '@/hooks/useGetAppById';
import { IApp } from '@/models/App.model';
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
    Heading,
    IconButton,
    Skeleton,
    Tab,
    TabList,
    Tabs,
    Text,
} from '@chakra-ui/react';
import { useState } from 'react';
import { Node } from 'reactflow';
import { INodeAppData } from '../ProjectWorkflow.types';
import DisplayAppConfigs from './DisplayAppConfigs';
import FlowchartSideMenuAppOutputs from './FlowchartSideMenuAppOutputs';
import FlowchartSideMenuAppInputs from './FlowchartSideMenuAppOverview';
import TaskStatus from './TaskStatus';

function FlowchartSideMenuApp({ onClose, selectedNode }: { selectedNode: Node<INodeAppData>; onClose: () => void }) {
    const { data: app, isLoading, isError } = useGetAppById(selectedNode.data.appId);
    const [tabIndex, setTabIndex] = useState(0);
    const task = selectedNode.data.task;
    if (isLoading) {
        return <Skeleton w="100%" h="calc(100vh - 30px)" />;
    }

    if (isError) {
        return (
            <Text fontSize="sm" color="red.200">
                There was an error. Please refresh the page.
            </Text>
        );
    }

    return (
        <Box height="100vh" maxH="100vh" display="flex" flexDirection="column" paddingBottom={4}>
            <Box display="flex" justifyContent="space-between">
                <Box width="100%">
                    <Heading size="sm" mb="1" color="white" whiteSpace="break-spaces">
                        {app?.name || ''}
                        {selectedNode?.data?.task?.service && <Badge ml="2">{selectedNode.data.task.service}</Badge>}
                        {selectedNode?.data?.task?.service_branch && (
                            <Badge ml="2">{selectedNode.data.task.service_branch}</Badge>
                        )}
                    </Heading>
                    <ExpandableText
                        noOfLines={1}
                        showMoreColor="orange.300"
                        text={<Text fontSize="sm">{app?.desc_override || app?.desc || 'No description'}</Text>}
                    />
                </Box>
                <IconButton onClick={onClose} size="xs" colorScheme="red" aria-label="close">
                    <CloseIcon />
                </IconButton>
            </Box>
            <Box mt="2">
                <TaskStatus task={task} />
            </Box>
            <Box
                bgColor="white"
                borderRadius="md"
                overflowY="hidden"
                p="4"
                h="100%"
                flexGrow={1}
                marginBottom={4}
                mt="2"
            >
                <Card variant="outline" my="0" mb="2" borderTop="0px" borderBottom="0px">
                    <Accordion allowToggle allowMultiple>
                        <AccordionItem>
                            <AccordionButton py="1">
                                <Heading fontWeight="bold" fontSize="0.8rem" textTransform="uppercase">
                                    App Configs
                                </Heading>
                                <AccordionIcon marginLeft="auto" />
                            </AccordionButton>
                            <AccordionPanel p="0" px="2" bgColor="gray.100">
                                <DisplayAppConfigs
                                    showAdvanced={false}
                                    taskConfig={task.config}
                                    appConfig={app?.config}
                                />
                            </AccordionPanel>
                        </AccordionItem>
                        <AccordionItem>
                            <AccordionButton py="1">
                                <Heading fontWeight="bold" fontSize="0.8rem" textTransform="uppercase">
                                    Advanced App Configs
                                </Heading>
                                <AccordionIcon marginLeft="auto" />
                            </AccordionButton>
                            <AccordionPanel p="0" px="2" bgColor="gray.100">
                                <DisplayAppConfigs
                                    showAdvanced={true}
                                    taskConfig={task.config}
                                    appConfig={app?.config}
                                />
                            </AccordionPanel>
                        </AccordionItem>
                    </Accordion>
                </Card>
                <Tabs
                    index={tabIndex}
                    onChange={setTabIndex}
                    colorScheme="primary"
                    variant="solid-rounded"
                    isFitted
                    size="sm"
                    overflowY="hidden"
                >
                    <TabList color="primary" mb="2">
                        <Tab _hover={{ backgroundColor: 'primary.100' }}>Inputs</Tab>
                        <Tab _hover={{ backgroundColor: 'primary.100' }}>Outputs</Tab>
                    </TabList>
                </Tabs>

                <Box height="calc(100% - 30px)" overflowY="auto" color="black">
                    {tabIndex === 0 ? (
                        <FlowchartSideMenuAppInputs app={app as IApp} task={task} />
                    ) : (
                        <FlowchartSideMenuAppOutputs />
                    )}
                </Box>
            </Box>
        </Box>
    );
}

export default FlowchartSideMenuApp;
