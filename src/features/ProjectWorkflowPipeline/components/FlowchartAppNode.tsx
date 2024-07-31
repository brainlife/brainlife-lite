import useGetAppById from '@/hooks/useGetAppById';
import { Box, Heading, Link, Text } from '@chakra-ui/react';
import { getHeight, getWidth } from '@features/ProjectWorkflowPipeline/ProjectWorkflow.helpers';
import {
    DATATYPE_NODE_HEIGHT,
    DATATYPE_NODE_PADDING,
    DATATYPE_NODE_WIDTH,
    FlowchartNodeType,
    INodeAppData,
} from '@features/ProjectWorkflowPipeline/ProjectWorkflow.types';
import { useMemo } from 'react';
import { NodeProps } from 'reactflow';
import FlowchartAppDatatypeNode from './FlowchartAppDatatypeNode';
import './FlowchartNode.styles.css';

const WIDTH = getWidth(FlowchartNodeType.AppNode);

function FlowchartAppNode({ data, id }: NodeProps<INodeAppData>) {
    const { data: app, isLoading, isError } = useGetAppById(id);

    // const showZoomedOutView = useStore((s) => s.transform[2] < ZOOM_THRESHOLD);

    const height = useMemo(() => {
        if (!app) return 200;
        return getHeight(FlowchartNodeType.AppNode, app?.inputs.length, app?.outputs.length);
    }, [app]);

    const inputs = useMemo(() => {
        const inputs: {
            isInputOrOutput: 'input' | 'output';
            datatypeId: string;
            datatypeTags: string[];
        }[] = [...data.inputs];

        for (const appInput of app?.inputs || []) {
            if (!inputs.find((input) => input.datatypeId === (appInput.datatype as string))) {
                inputs.push({
                    isInputOrOutput: 'input',
                    datatypeId: appInput.datatype as string,
                    datatypeTags: appInput.datatype_tags || [],
                });
            }
        }

        return inputs;
    }, [app?.inputs, data.inputs]);

    if (isLoading || data === undefined) {
        return (
            <Box width={`${WIDTH}px`} height={`${height}px`} className="app-node-container">
                <Text>Loading</Text>
            </Box>
        );
    }

    if (data === null || isError) {
        return (
            <Box width={`${WIDTH}px`} height={`${height}px`} className="app-node-container">
                <Text>App not found</Text>
            </Box>
        );
    }
    // if (showZoomedOutView) {
    //     return <FlowchartAppNodeZoomedOutView {...data} />;
    // }

    return (
        <>
            <Box zIndex={1} width={`${WIDTH}px`} height={`${height}px`} className="app-node-container">
                <Box
                    paddingX={`${DATATYPE_NODE_PADDING / 2}px`}
                    height={`${DATATYPE_NODE_HEIGHT / 2}px`}
                    display="flex"
                    alignItems="center"
                >
                    <Link>
                        <Heading marginRight="auto" noOfLines={1} fontSize="12px">
                            {app?.name || ''}
                        </Heading>
                    </Link>
                </Box>
                <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    height={`${DATATYPE_NODE_HEIGHT / 2}px`}
                >
                    <Box width="50%">
                        <Text paddingX={`${DATATYPE_NODE_PADDING / 2}px`} fontSize="8px">
                            Input(s)
                        </Text>
                    </Box>
                    <Box></Box>
                    <Box width="50%">
                        <Text paddingX={`${DATATYPE_NODE_PADDING / 2}px`} fontSize="8px">
                            Output(s)
                        </Text>
                    </Box>
                </Box>
                <Box display="flex">
                    <Box width={`${DATATYPE_NODE_WIDTH}px`}>
                        {(app?.inputs || []).map((input, index) => {
                            if (!input) return <></>;

                            const datatypeId =
                                typeof input.datatype === 'string' ? input.datatype : input.datatype?._id;

                            return (
                                <FlowchartAppDatatypeNode
                                    key={datatypeId || index}
                                    appId={app?._id || ''}
                                    isInputOrOutput="input"
                                    datatypeId={datatypeId || ''}
                                    datatypeTags={input.datatype_tags || []}
                                />
                            );
                        })}
                    </Box>
                    <Box width={`${DATATYPE_NODE_PADDING * 2 + DATATYPE_NODE_PADDING / 2}px`}></Box>
                    <Box width={`${DATATYPE_NODE_WIDTH}px`}>
                        {(app?.outputs || []).map((output, index) => {
                            if (!output) return <></>;

                            const datatypeId =
                                typeof output.datatype === 'string' ? output.datatype : output.datatype?._id;

                            return (
                                <FlowchartAppDatatypeNode
                                    key={datatypeId || index}
                                    appId={app?._id || ''}
                                    isInputOrOutput="output"
                                    datatypeId={datatypeId || ''}
                                    datatypeTags={output.datatype_tags || []}
                                />
                            );
                        })}
                    </Box>
                </Box>
            </Box>
        </>
    );
}

export default FlowchartAppNode;
