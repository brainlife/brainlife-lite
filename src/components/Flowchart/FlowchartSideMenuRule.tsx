import ExpandableTextChakra from '@/components/ExpandableTextChakra';
import { INodeAppData } from '@/components/Flowchart/Flowchart.types';
import { useGetRuleByRuleId } from '@/components/Flowchart/store/Flowchart.store.getters';
import { appQueries } from '@/hooks/appQueries';
import { IApp } from '@/models/App.model';
import { CloseIcon } from '@chakra-ui/icons';
import { Badge, Box, Heading, IconButton, Skeleton, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Node } from 'reactflow';
import './FlowchartSideMenuApp.styles.css';
import FlowchartSideMenuRuleActions from './FlowchartSideMenuRuleActions';
import FlowchartSideMenuRuleConfigs from './FlowchartSideMenuRuleConfigs';
import FlowchartSideMenuRuleEditForm from './FlowchartSideMenuRuleEditForm';
import FlowchartSideMenuRuleDisplaySummary from './FlowchartSideMenuRuleDisplaySummary';

function FlowchartSideMenuRule({ onClose, selectedNode }: { selectedNode: Node<INodeAppData>; onClose: () => void }) {
    const { data: app, isLoading, isError } = useQuery(appQueries.detail(selectedNode.data.appId));
    const rule = useGetRuleByRuleId(selectedNode.data.ruleId || '');
    const [editMode, setEditMode] = useState(false);

    const onCancelEdit = () => {
        setEditMode(false);
    };

    // useTasksWebsocket(selectedTask?.instance_id);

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
            overflow="hidden"
            // overflowY="auto"
            className="flowchart-sidemenu-scrollbar"
        >
            <Box display="flex" justifyContent="space-between">
                <Box>
                    <Heading size="sm" mb="1" color="white" whiteSpace="break-spaces">
                        RULE: {app?.name || ''}
                        {app?.github && <Badge ml="2">{app.github}</Badge>}
                        {app?.github_branch && <Badge ml="2">{app.github_branch}</Badge>}
                    </Heading>
                    <ExpandableTextChakra
                        noOfLines={1}
                        showMoreColor="secondary.200"
                        text={
                            <Text fontSize="xs" color="gray.400">
                                {app?.desc_override || app?.desc || 'No description'}
                            </Text>
                        }
                    />
                </Box>
                <IconButton onClick={onClose} size="xs" colorScheme="red" aria-label="close">
                    <CloseIcon />
                </IconButton>
            </Box>

            {editMode ? (
                <FlowchartSideMenuRuleEditForm selectedApp={app as IApp} onCancelEdit={onCancelEdit} rule={rule} />
            ) : (
                <>
                    <Box my="1">
                        <FlowchartSideMenuRuleActions setEditMode={setEditMode} rule={rule} onClose={onClose} />
                    </Box>
                    <Box overflowY="auto">
                        <FlowchartSideMenuRuleConfigs rule={rule} app={app ?? undefined} />
                        <FlowchartSideMenuRuleDisplaySummary ruleId={selectedNode.data.ruleId} />
                    </Box>
                </>
            )}
        </Box>
    );
}

export default FlowchartSideMenuRule;
