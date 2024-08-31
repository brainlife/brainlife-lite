import Datatype from '@/components/Datatype';
import {
    DATATYPE_NODE_PADDING,
    DATATYPE_NODE_WIDTH,
    FlowchartNodeType,
    INodeAppData,
} from '@/features/ProjectWorkflowPlayground/ProjectWorkflow.types';
import useGetAppById from '@/hooks/useGetAppById';
import { Alert, AlertIcon, Box, Heading, Skeleton, Text } from '@chakra-ui/react';
import { useEffect } from 'react';
import { Handle, NodeProps, Position, useUpdateNodeInternals } from 'reactflow';
import { getHeight, getWidth } from './Flowchart.helpers';
import './FlowchartNode.styles.css';

const WIDTH = getWidth(FlowchartNodeType.AppNode);
const HEIGHT = getHeight(FlowchartNodeType.AppNode);

function FlowchartAppNode({ data, id }: NodeProps<INodeAppData>) {
    const { data: app, isLoading, isError } = useGetAppById(data.appId);
    const updateNodeInternals = useUpdateNodeInternals();

    // const showZoomedOutView = useStore((s) => s.transform[2] < ZOOM_THRESHOLD);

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
    // if (showZoomedOutView) {
    //     return <FlowchartAppNodeZoomedOutView {...data} />;
    // }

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
                            <Box overflowY="auto" maxH="calc(100% - 2px)" className="nowheel">
                                {(app?.inputs || []).map((input, index) => {
                                    if (!input || !input.datatype || typeof input.datatype === 'string') return <></>;
                                    const datatype = input.datatype;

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
                            <Box overflowY="auto" maxH="calc(100% - 2px)" className="nowheel">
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
                <Box height={`${(HEIGHT / 16) * 3}px`} display="flex" alignItems="flex-end">
                    <Alert
                        height={`${HEIGHT / 8}px`}
                        padding={`${DATATYPE_NODE_PADDING / 2}px`}
                        borderRadius="md"
                        status="success"
                        borderTopRadius={0}
                        color="initial"
                    >
                        <AlertIcon mr="4px" width="10px" />
                        {/* <Box mr="4px">
                        <Spinner width="10px" height="10px" color="primary" thickness="2px" speed="1s" />
                    </Box> */}
                        <Box display="flex" flexDirection="column">
                            <Heading fontSize="4px">Running</Heading>
                            <Text lineHeight="normal" fontSize="4px">
                                Activating cortex neural nets random words here
                            </Text>
                        </Box>
                    </Alert>
                </Box>
            </Box>
        </>
    );
}

export default FlowchartAppNode;
