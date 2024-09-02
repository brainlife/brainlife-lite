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
    Icon,
    IconButton,
    Skeleton,
    Tab,
    TabList,
    Tabs,
    Text,
} from '@chakra-ui/react';
import { File } from 'lucide-react';
import { useState } from 'react';
import { Node } from 'reactflow';
import { INodeAppData } from '../ProjectWorkflow.types';
import { useGetStoreTaskById } from '../store/Playground.store';
import DisplayAppConfigs from './DisplayAppConfigs';
import './FlowchartSideMenuApp.styles.css';
import FlowchartSideMenuAppInputs from './FlowchartSideMenuAppInputs';
import FlowchartSideMenuAppOutputs from './FlowchartSideMenuAppOutputs';
import TaskStatus from './TaskStatus';
import DisplayTaskFiles from '@/components/TaskFiles/DisplayTaskFiles';

function FlowchartSideMenuApp({ onClose, selectedNode }: { selectedNode: Node<INodeAppData>; onClose: () => void }) {
    const { data: app, isLoading, isError } = useGetAppById(selectedNode.data.appId);
    const [tabIndex, setTabIndex] = useState(0);
    const task = useGetStoreTaskById(selectedNode.data.taskId);

    if (isLoading) {
        return <Skeleton w="100%" h="calc(100̦vh - 30px)" />;
    }

    if (isError || !task) {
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
                        {task?.service && <Badge ml="2">{task.service}</Badge>}
                        {task?.service_branch && <Badge ml="2">{task.service_branch}</Badge>}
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
                <TaskStatus
                    size="md"
                    showDetails={true}
                    boxProps={{ padding: '0.5rem' }}
                    textProps={{ wordBreak: 'break-all', whiteSpace: 'wrap' }}
                    task={task}
                    showActions
                />
            </Box>
            <Box bgColor="white" borderRadius="md" p="4" flexGrow="1" mt="2">
                <Card variant="outline" my="0" mb="2" borderTop="0px" borderBottom="0px">
                    <Box display="block">
                        <Accordion allowMultiple>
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
                    </Box>
                </Card>
                <Card variant="outline" my="0" mb="2" borderTop="0px" borderBottom="0px">
                    <Box display="block">
                        <Accordion allowMultiple>
                            <AccordionItem>
                                <h2>
                                    <AccordionButton py="1">
                                        <Icon mr="2">
                                            <File />
                                        </Icon>
                                        <Box display="flex" flexDirection="column" alignItems="flex-start">
                                            <Heading fontWeight="bold" fontSize="0.8rem" textTransform="uppercase">
                                                Files / Logs
                                            </Heading>
                                            <Text fontSize="xs" textAlign="left">
                                                view or download the output files generated by this app
                                            </Text>
                                        </Box>
                                        <AccordionIcon marginLeft="auto" />
                                    </AccordionButton>
                                </h2>
                                <AccordionPanel p="0" px="2">
                                    <DisplayTaskFiles taskId={task._id} path="" />
                                </AccordionPanel>
                            </AccordionItem>
                        </Accordion>
                    </Box>
                </Card>
                <Tabs
                    index={tabIndex}
                    onChange={setTabIndex}
                    colorScheme="primary"
                    variant="solid-rounded"
                    isFitted
                    size="sm"
                    my="4"
                >
                    <TabList color="primary" mb="2">
                        <Tab _hover={{ backgroundColor: 'primary.100' }}>Inputs</Tab>
                        <Tab _hover={{ backgroundColor: 'primary.100' }}>Outputs</Tab>
                    </TabList>
                </Tabs>

                {tabIndex === 0 ? (
                    <FlowchartSideMenuAppInputs app={app as IApp} task={task} />
                ) : (
                    <FlowchartSideMenuAppOutputs app={app as IApp} task={task} />
                )}
            </Box>
        </Box>
    );
}

export default FlowchartSideMenuApp;
