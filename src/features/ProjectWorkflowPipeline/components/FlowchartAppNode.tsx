import { Box, Heading, Link, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Handle, NodeProps, Position, useStore } from 'reactflow';
import FlowchartAppNodeZoomedOutView from './FlowChartAppNodeZoomedOutView';
import './FlowchartAppNode.styles.css';
import FlowchartDatatype from './FlowchartDatatype';
import {
    DATATYPE_NODE_HEIGHT_HALF,
    DATATYPE_NODE_PADDING,
    DATATYPE_NODE_PADDING_HALF,
    DATATYPE_NODE_WIDTH,
    FlowchartNodeType,
    ZOOM_THRESHOLD,
} from '@features/ProjectWorkflowPipeline/ProjectWorkflow.types';
import { IApp, IDataType } from '@models/App.model';
import { getHeight, getWidth } from '@features/ProjectWorkflowPipeline/ProjectWorkflow.helpers';

const WIDTH = getWidth(FlowchartNodeType.AppNode);

function FlowchartAppNode(node: NodeProps<IApp>) {
    const { data } = node;
    const showZoomedOutView = useStore((s) => s.transform[2] < ZOOM_THRESHOLD);

    const height = useMemo(() => {
        return getHeight(FlowchartNodeType.AppNode, data);
    }, [data]);

    if (showZoomedOutView) {
        return <FlowchartAppNodeZoomedOutView {...data} />;
    }

    return (
        <>
            <Box width={`${WIDTH}px`} height={`${height}px`} className="app-node-container">
                <Box
                    paddingX={`${DATATYPE_NODE_PADDING_HALF}px`}
                    height={`${DATATYPE_NODE_HEIGHT_HALF}px`}
                    display="flex"
                    alignItems="center"
                >
                    <Link>
                        <Heading marginRight="auto" noOfLines={1} size="sm">
                            {data.name}
                        </Heading>
                    </Link>
                </Box>
                <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    height={`${DATATYPE_NODE_HEIGHT_HALF}px`}
                >
                    <Box width="50%">
                        <Text paddingX={`${DATATYPE_NODE_PADDING_HALF}px`} fontSize="xs">
                            Input(s)
                        </Text>
                    </Box>
                    <Box width={`${DATATYPE_NODE_PADDING * 2 + DATATYPE_NODE_PADDING_HALF}px`}></Box>
                    <Box width="50%">
                        <Text paddingX={`${DATATYPE_NODE_PADDING_HALF}px`} fontSize="xs">
                            Output(s)
                        </Text>
                    </Box>
                </Box>
                <Box display="flex">
                    <Box width={`${DATATYPE_NODE_WIDTH}px`}>
                        {data.inputs.map((input, index) => {
                            if (!input?.datatype) return <></>;

                            return (
                                <div key={input._id} style={{ position: 'relative' }}>
                                    <Handle type="target" id={input._id} position={Position.Left} />
                                    <Box mb={`${DATATYPE_NODE_PADDING_HALF}px`}>
                                        <FlowchartDatatype
                                            key={input.id || index}
                                            styleProps={{
                                                borderTopLeftRadius: '0px',
                                                borderBottomLeftRadius: '0px',
                                            }}
                                            {...(input.datatype as IDataType)}
                                        />
                                    </Box>
                                </div>
                            );
                        })}
                    </Box>
                    <Box width={`${DATATYPE_NODE_PADDING * 2 + DATATYPE_NODE_PADDING_HALF}px`}></Box>
                    <Box width={`${DATATYPE_NODE_WIDTH}px`}>
                        {data.outputs.map((output, index) => {
                            if (!output?.datatype) return <></>;

                            return (
                                <div key={output._id} style={{ position: 'relative' }}>
                                    <Handle type="source" id={output._id} position={Position.Right} />
                                    <Box mb={`${DATATYPE_NODE_PADDING_HALF}px`}>
                                        <FlowchartDatatype
                                            key={output.id || index}
                                            styleProps={{
                                                borderTopRightRadius: '0px',
                                                borderBottomRightRadius: '0px',
                                            }}
                                            {...(output.datatype as IDataType)}
                                        />
                                    </Box>
                                </div>
                            );
                        })}
                    </Box>
                </Box>
            </Box>
        </>
    );
}

export default FlowchartAppNode;
