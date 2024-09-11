import Datatype from '@/components/Datatype';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.helpers';
import {
    DATATYPE_NODE_PADDING,
    DATATYPE_NODE_WIDTH,
    FlowchartNodeType,
    INodeAppData,
    ZOOM_THRESHOLD,
} from '@/components/Flowchart/Flowchart.types';
import useGetAppById from '@/hooks/useGetAppById';
import { Box, Heading, Skeleton, Text } from '@chakra-ui/react';
import { useEffect } from 'react';
import { Handle, NodeProps, Position, useStore, useUpdateNodeInternals } from 'reactflow';
import { useGetRuleByIdentifier, useGetTasksForAppIdentifier } from '../store/Playground.store';
import FlowchartAppNodeZoomedOutView from './FlowChartAppNodeZoomedOutView';
import './FlowchartNode.styles.css';

const WIDTH = getWidth(FlowchartNodeType.AppNode);
const HEIGHT = getHeight(FlowchartNodeType.AppNode);

function FlowchartAppNode({ data, id }: NodeProps<INodeAppData>) {
    const { data: app, isLoading, isError } = useGetAppById(data.appId);
    const tasks = useGetTasksForAppIdentifier(data.appRuleIdentifier);
    const rule = useGetRuleByIdentifier(data.appRuleIdentifier);
    const updateNodeInternals = useUpdateNodeInternals();
    const showZoomedOutView = useStore((s) => s.transform[2] < ZOOM_THRESHOLD);

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals, app]);

    if (isLoading || data === undefined) {
        return (
            <Skeleton width={`${WIDTH}px`} height={`${HEIGHT}px`} className="app-node-container">
                <Text>Loading</Text>
            </Skeleton>
        );
    }

    if (data === null || isError) {
        return (
            <Box width={`${WIDTH}px`} height={`${HEIGHT}px`} className="app-node-container">
                <Text>App not found</Text>
            </Box>
        );
    }
    if (showZoomedOutView) {
        return <FlowchartAppNodeZoomedOutView app={app} nodeId={id} tasks={tasks} />;
    }

    return (
        <>
            <Box zIndex={1} width={`${WIDTH}px`} height={`${HEIGHT}px`} className="app-node-container">
                <Box
                    paddingX={`${DATATYPE_NODE_PADDING / 2}px`}
                    height={`${(HEIGHT / 16) * 2}px`}
                    display="flex"
                    alignItems="center"
                >
                    <Heading marginRight="auto" noOfLines={2} fontSize="12px">
                        {app?.name || ''}
                    </Heading>
                </Box>
                <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    height={`${(HEIGHT / 16) * 2}px`}
                >
                    <Box width="50%">
                        <Text fontWeight="bold" paddingLeft={`${DATATYPE_NODE_PADDING / 2}px`} fontSize="8px">
                            Inputs ({app?.inputs.length || 0})
                        </Text>
                    </Box>
                    <Box width={`${DATATYPE_NODE_PADDING * 2 + DATATYPE_NODE_PADDING / 2}px`}></Box>
                    <Box width="50%">
                        <Text fontWeight="bold" paddingLeft={`${DATATYPE_NODE_PADDING / 2}px`} fontSize="8px">
                            Outputs ({app?.outputs.length || 0})
                        </Text>
                    </Box>
                </Box>
                <Box display="flex" height={`${(HEIGHT / 16) * 9}px`}>
                    <Box width={`${DATATYPE_NODE_WIDTH}px`}>
                        <Box
                            bgColor="currBgColor"
                            h="100%"
                            borderTopRightRadius="md"
                            borderBottomRightRadius="md"
                            paddingX={`${DATATYPE_NODE_PADDING / 2}px`}
                        >
                            <Box overflowY="auto" maxH="calc(100% - 2px)" className="nowheel" py="1">
                                {(app?.inputs || []).map((input, index) => {
                                    if (!input || !input.datatype || typeof input.datatype === 'string') return <></>;
                                    const datatype = input.datatype;

                                    return (
                                        <Datatype
                                            key={index}
                                            noOfLines={10}
                                            name={datatype?.name || ''}
                                            optional={input.optional || false}
                                            datatypeTags={[]}
                                            supportsJupyterNotebook={datatype?.groupAnalysis || false}
                                            size="xxs"
                                            textProps={{
                                                lineHeight: '10px',
                                            }}
                                        />
                                    );
                                })}
                            </Box>
                        </Box>
                        <Handle style={{ zIndex: 999 }} type="target" id={`${id}:input`} position={Position.Left} />
                    </Box>
                    <Box width={`${DATATYPE_NODE_PADDING * 2 + DATATYPE_NODE_PADDING / 2}px`}></Box>
                    <Box width={`${DATATYPE_NODE_WIDTH}px`}>
                        <Box
                            bgColor="currBgColor"
                            h="100%"
                            borderTopLeftRadius="md"
                            borderBottomLeftRadius="md"
                            paddingX={`${DATATYPE_NODE_PADDING / 2}px`}
                        >
                            {/* for some reason the content is blurry if overflowY is set as the parent node, so i need to set it as a child node instead */}
                            <Box overflowY="auto" maxH="calc(100% - 2px)" className="nowheel" py="1">
                                {(app?.outputs || []).map((output, index) => {
                                    if (!output || !output.datatype || typeof output.datatype === 'string')
                                        return <></>;
                                    const datatype = output.datatype;

                                    return (
                                        <Datatype
                                            key={index}
                                            noOfLines={10}
                                            name={datatype?.name || ''}
                                            datatypeTags={[]}
                                            supportsJupyterNotebook={datatype?.groupAnalysis || false}
                                            size="xxs"
                                            textProps={{
                                                lineHeight: '10px',
                                            }}
                                        />
                                    );
                                })}
                            </Box>
                        </Box>
                        <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
                    </Box>
                </Box>
                <Box height={`${(HEIGHT / 16) * 3}px`} display="flex" flexDirection="column">
                    <Box h="30%"></Box>
                    <Box h="70%">
                        {/* <TaskStatus
                            task={task}
                            size="xs"
                            showDetails={false}
                            boxProps={{
                                h: '100%',
                                px: '2',
                                borderTopRadius: 0,
                            }}
                            textProps={{
                                overflow: 'hidden',
                                whiteSpace: 'nowrap',
                                maxH: `20px`,
                                maxW: `${WIDTH - 30}px`,
                                textOverflow: 'ellipsis',
                            }}
                        /> */}
                    </Box>
                </Box>
            </Box>
        </>
    );
}

export default FlowchartAppNode;
