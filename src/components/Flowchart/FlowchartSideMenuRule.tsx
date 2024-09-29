import ExpandableText from '@/components/ExpandableText';
import { INodeAppData } from '@/components/Flowchart/Flowchart.types';
import DisplayTaskFiles from '@/components/TaskFiles/DisplayTaskFiles';
import useGetAppById from '@/hooks/useGetAppById';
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
    Icon,
    IconButton,
    Skeleton,
    Tab,
    TabList,
    Tabs,
    Text,
} from '@chakra-ui/react';
import { File } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Node } from 'reactflow';
import TaskStatus from '../TaskStatus';
import useTasksWebsocket from '../../features/ProjectWorkflowPlayground/hooks/useTasksWebsocket';
import DisplayAppConfigs from '../DisplayAppConfigs';
import DisplayAppInputsOutputs from '../DisplayAppInputsOutputs';
import './FlowchartSideMenuApp.styles.css';
import FlowchartSideMenuAppInputs from './FlowchartSideMenuAppInput';
import FlowchartSideMenuAppOutputs from './FlowchartSideMenuAppOutputs';
import FlowchartSideMenuSelectTask from './FlowchartSideMenuSelectTask';
import { useGetRuleByRuleId, useGetTasksByRuleId } from '@/components/Flowchart/store/Flowchart.store.getters';
import { IApp } from '@/models/App.model';

function FlowchartSideMenuRule({ onClose, selectedNode }: { selectedNode: Node<INodeAppData>; onClose: () => void }) {
    const { data: app, isLoading, isError } = useGetAppById(selectedNode.data.appId);
    const [tabIndex, setTabIndex] = useState(0);
    const rule = useGetRuleByRuleId(selectedNode.data.ruleId || '');
    const tasks = useGetTasksByRuleId(selectedNode.data.ruleId);

    const [selectedTaskIndex, setSelectedTaskIndex] = useState(0);

    useEffect(() => {
        setSelectedTaskIndex(0);
    }, [selectedNode]);

    const selectedTask = tasks[selectedTaskIndex];
    useTasksWebsocket(selectedTask?.instance_id);

    const ruleAppWithUpdatedInputsOutputs = useMemo(() => {
        const newApp = { ...(app as IApp) };
        newApp.inputs = newApp.inputs.map((input) => {
            const extraDatatypeTags = (rule?.extra_datatype_tags?.[input.id || ''] ?? []) as string[];
            return {
                ...input,
                datatype_tags: [...(input.datatype_tags || []), ...extraDatatypeTags],
            };
        });
        return newApp;
    }, [app, rule]);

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
                    <ExpandableText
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
                        <Accordion allowMultiple>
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
                                    <DisplayAppInputsOutputs app={ruleAppWithUpdatedInputsOutputs} />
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
                                    <DisplayAppConfigs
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
                                    <DisplayAppConfigs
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

                        <Box mb="2">
                            <TaskStatus
                                size="md"
                                showDetails={true}
                                boxProps={{ padding: '0.5rem' }}
                                textProps={{ wordBreak: 'break-all', whiteSpace: 'wrap' }}
                                task={selectedTask}
                                showActions
                            />
                        </Box>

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
                                                    <Heading
                                                        fontWeight="bold"
                                                        fontSize="0.8rem"
                                                        textTransform="uppercase"
                                                    >
                                                        Files / Logs
                                                    </Heading>
                                                    <Text fontSize="xs" textAlign="left">
                                                        view or download the output files generated
                                                    </Text>
                                                </Box>
                                                <AccordionIcon marginLeft="auto" />
                                            </AccordionButton>
                                        </h2>
                                        <AccordionPanel p="0" px="2">
                                            <DisplayTaskFiles taskId={selectedTask?._id} />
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
                            <Box>
                                {(selectedTask.config?._inputs || []).map((input) => (
                                    <FlowchartSideMenuAppInputs key={input.id} taskInput={input} />
                                ))}
                            </Box>
                        ) : (
                            <Box>
                                {(selectedTask.config?._outputs || []).map((output, index) => (
                                    <FlowchartSideMenuAppOutputs
                                        key={index}
                                        taskId={selectedTask?._id as string}
                                        taskOutput={output}
                                    />
                                ))}
                            </Box>
                        )}
                    </>
                )}
            </Box>
        </Box>
    );
}

export default FlowchartSideMenuRule;
