import ExpandableText from '@/components/ExpandableText';
import { INodeAppData } from '@/components/Flowchart/Flowchart.types';
import { useGetRuleByRuleId, useGetTasksByRuleId } from '@/components/Flowchart/store/Flowchart.store.getters';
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
    Button,
    Card,
    Divider,
    Heading,
    IconButton,
    Skeleton,
    Text,
} from '@chakra-ui/react';
import { useEffect, useMemo, useState } from 'react';
import { Node } from 'reactflow';
import useTasksWebsocket from '../../features/ProjectWorkflowPlayground/hooks/useTasksWebsocket';
import DisplayAppConfigs from '../DisplayAppConfigs';
import DisplayAppInputsOutputs from '../DisplayAppInputsOutputs';
import './FlowchartSideMenuApp.styles.css';
import FlowchartSideMenuAppTask from './FlowchartSideMenuAppTask';
import FlowchartSideMenuRuleSummary from './FlowchartSideMenuRuleSummary';
import FlowchartSideMenuSelectTask from './FlowchartSideMenuSelectTask';
import { EditIcon } from 'lucide-react';

function FlowchartSideMenuRule({ onClose, selectedNode }: { selectedNode: Node<INodeAppData>; onClose: () => void }) {
    const { data: app, isLoading, isError } = useGetAppById(selectedNode.data.appId);
    const rule = useGetRuleByRuleId(selectedNode.data.ruleId || '');
    const tasks = useGetTasksByRuleId(selectedNode.data.ruleId);
    const [view, setView] = useState<'rule' | 'app'>('rule');

    const [selectedTaskIndex, setSelectedTaskIndex] = useState(0);

    useEffect(() => {
        setSelectedTaskIndex(0);
    }, [selectedNode]);

    const selectedTask = tasks[selectedTaskIndex];
    // useTasksWebsocket(selectedTask?.instance_id);

    const ruleAppWithUpdatedInputsOutputs = useMemo(() => {
        const newApp = { ...(app as IApp) };
        newApp.inputs = (newApp.inputs || []).map((input) => {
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
            w="100%"
            display="flex"
            flexDirection="column"
            p="4"
            overflowY="auto"
            className="flowchart-sidemenu-scrollbar"
        >
            <Box display="flex" justifyContent="space-between">
                <Box display="flex" justifyContent="space-between">
                    <Button size="sm" colorScheme="orange" mr="4" w="180px">
                        <EditIcon style={{ marginRight: '8px' }} size="20" />
                        Edit Rule
                    </Button>
                </Box>
                <IconButton onClick={onClose} size="xs" colorScheme="red" aria-label="close">
                    <CloseIcon />
                </IconButton>
            </Box>
            <Box width="100%" my="3">
                <Heading size="sm" mb="1" color="white" whiteSpace="break-spaces">
                    RULE: {app?.name || ''}
                    {app?.github && <Badge ml="2">{app.github}</Badge>}
                    {app?.github_branch && <Badge ml="2">{app.github_branch}</Badge>}
                </Heading>
                <ExpandableText
                    noOfLines={1}
                    showMoreColor="secondary.200"
                    text={<Text fontSize="sm">{app?.desc_override || app?.desc || 'No description'}</Text>}
                />
            </Box>
            <Box borderRadius="xl">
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
                                <AccordionPanel p="0" px="2">
                                    <DisplayAppInputsOutputs rule={rule} app={ruleAppWithUpdatedInputsOutputs} />
                                </AccordionPanel>
                            </AccordionItem>
                            <AccordionItem>
                                <h2>
                                    <AccordionButton py="1">
                                        <Heading fontWeight="bold" fontSize="0.8rem" textTransform="uppercase">
                                            Rule Configs
                                        </Heading>
                                        <AccordionIcon marginLeft="auto" />
                                    </AccordionButton>
                                </h2>
                                <AccordionPanel p="0" px="2">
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
                                        Advanced Rule Configs
                                    </Heading>
                                    <AccordionIcon marginLeft="auto" />
                                </AccordionButton>
                                <AccordionPanel p="0" px="2">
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
                {view === 'rule' && <FlowchartSideMenuRuleSummary ruleId={selectedNode.data.ruleId} />}
                {view === 'app' && selectedTask && (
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

export default FlowchartSideMenuRule;
