import { Box, Button, Heading, IconButton, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Handle, NodeProps, Position, useStore } from 'reactflow';
import { IDataType } from '../../hooks/useGetDataTypes';
import { IApp } from '../../hooks/useGetPipelines';
import './FlowchartAppNode.styles.css';
import FlowchartDatatype from './FlowchartDatatype';
import {
    DATATYPE_NODE_HEIGHT_HALF,
    DATATYPE_NODE_PADDING,
    DATATYPE_NODE_PADDING_HALF,
    DATATYPE_NODE_WIDTH,
    FlowchartNodeType,
    getHeight,
    getWidth,
} from './utils';
import FlowchartAppNodeZoomedOutView from './FlowChartAppNodeZoomedOutView';
import { Edit } from 'lucide-react';

const WIDTH = getWidth(FlowchartNodeType.AppNode);

function FlowchartAppNode(node: NodeProps<IApp>) {
    const { data } = node;
    const showZoomedOutView = useStore((s) => s.transform[2] < 0.55);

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
                    <Heading marginRight="auto" noOfLines={1} size="md">
                        {data._id} {data.name}
                    </Heading>
                    <Button colorScheme="blue" leftIcon={<Edit />} size="sm">
                        Edit
                    </Button>
                </Box>
                <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    height={`${DATATYPE_NODE_HEIGHT_HALF}px`}
                >
                    <Box width="50%">
                        <Heading paddingX={`${DATATYPE_NODE_PADDING_HALF}px`} size="xs">
                            Input(s)
                        </Heading>
                    </Box>
                    <Box width={`${DATATYPE_NODE_PADDING * 2 + DATATYPE_NODE_PADDING_HALF}px`}></Box>
                    <Box width="50%">
                        <Heading paddingX={`${DATATYPE_NODE_PADDING_HALF}px`} size="xs">
                            Output(s)
                        </Heading>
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
