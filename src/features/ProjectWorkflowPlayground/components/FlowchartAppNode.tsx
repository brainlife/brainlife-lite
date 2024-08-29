import useGetAppById from '@/hooks/useGetAppById';
import { Box, Heading, Skeleton, Text } from '@chakra-ui/react';
import {
    DATATYPE_NODE_HEIGHT,
    DATATYPE_NODE_PADDING,
    DATATYPE_NODE_WIDTH,
    FlowchartNodeType,
    INodeAppData,
} from '@/features/ProjectWorkflowPlayground/ProjectWorkflow.types';
import { useMemo } from 'react';
import { NodeProps } from 'reactflow';
import FlowchartAppDatatypeNode from './FlowchartAppDatatypeNode';
import './FlowchartNode.styles.css';
import { getHeight, getWidth } from './Flowchart.helpers';
import { generateDatatypeId } from '@/utils/Datatype.helpers';

const WIDTH = getWidth(FlowchartNodeType.AppNode);

function FlowchartAppNode({ data, id }: NodeProps<INodeAppData>) {
    const { data: app, isLoading, isError } = useGetAppById(data.appId);

    // const showZoomedOutView = useStore((s) => s.transform[2] < ZOOM_THRESHOLD);

    const height = useMemo(() => {
        return getHeight(FlowchartNodeType.AppNode, app?.inputs.length, app?.outputs.length);
    }, [app]);

    if (isLoading || data === undefined) {
        return (
            <Skeleton width={`${WIDTH}px`} height={`${height}px`} className="app-node-container">
                <Text>Loading</Text>
            </Skeleton>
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
                    <Heading marginRight="auto" noOfLines={1} fontSize="12px">
                        {app?.name || ''}
                    </Heading>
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
                            const key = generateDatatypeId(datatypeId || '', input.datatype_tags || []);

                            return (
                                <FlowchartAppDatatypeNode
                                    key={key}
                                    nodeId={id || ''}
                                    isInputOrOutput="input"
                                    datatypeId={datatypeId || ''}
                                    datatypeTags={input.datatype_tags || []}
                                />
                            );
                        })}
                    </Box>
                    <Box width={`${DATATYPE_NODE_PADDING * 2 + DATATYPE_NODE_PADDING / 2}px`}></Box>
                    <Box width={`${DATATYPE_NODE_WIDTH}px`}>
                        {(app?.outputs || []).map((output) => {
                            if (!output) return <></>;
                            const datatypeId =
                                typeof output.datatype === 'string' ? output.datatype : output.datatype?._id;
                            const key = generateDatatypeId(datatypeId || '', output.datatype_tags || []);

                            return (
                                <FlowchartAppDatatypeNode
                                    key={key}
                                    nodeId={id || ''}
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
