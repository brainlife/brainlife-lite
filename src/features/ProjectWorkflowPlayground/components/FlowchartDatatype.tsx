import Datatype from '@/components/Datatype';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { Alert, AlertIcon, Box, Heading, Skeleton, Text } from '@chakra-ui/react';
import { AlertCircle } from 'lucide-react';
import { NodeProps } from 'reactflow';
import {
    DATATYPE_NODE_HEIGHT,
    DATATYPE_NODE_PADDING,
    DATATYPE_NODE_WIDTH,
    INodeDatatypeData,
} from '../ProjectWorkflow.types';
import './FlowchartNode.styles.css';
import { useGetStoreTaskOutputById } from '../store/Playground.store';

function FlowchartDatatype({ data }: NodeProps<INodeDatatypeData>) {
    const taskOutput = useGetStoreTaskOutputById(data.taskId, data.outputId);
    const { data: datatype, isLoading, isError } = useGetDataTypeById(taskOutput?.datatype);
    const datatypeTags = taskOutput?.datatype_tags || [];

    // const showZoomedOutView = useStore((s) => s.transform[2] < ZOOM_THRESHOLD);

    if (datatype === undefined || isLoading) {
        return (
            <Skeleton
                height={`${DATATYPE_NODE_HEIGHT}px`}
                width={`${DATATYPE_NODE_WIDTH}px`}
                padding={`${DATATYPE_NODE_PADDING / 2}px`}
                className="datatype-node-container"
            />
        );
    }

    if (datatype === null || isError) {
        return (
            <Box
                height={`${DATATYPE_NODE_HEIGHT}px`}
                width={`${DATATYPE_NODE_WIDTH}px`}
                padding={`${DATATYPE_NODE_PADDING / 2}px`}
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifyContent="center"
                className="datatype-node-container"
                bgColor="error"
            >
                <Box>
                    <AlertCircle size="14" color="white" />
                </Box>
                <Text fontSize="8px" textAlign="center" color="white">
                    There was an error getting the datatype.
                </Text>
            </Box>
        );
    }

    return (
        <Box
            height={`${DATATYPE_NODE_HEIGHT}px`}
            width={`${DATATYPE_NODE_WIDTH}px`}
            className="datatype-node-container"
        >
            <Box height={`${(DATATYPE_NODE_HEIGHT / 4) * 3}px`} padding={`${DATATYPE_NODE_PADDING / 2}px`}>
                <Datatype
                    textProps={{ lineHeight: '10px' }}
                    noOfLines={10}
                    supportsJupyterNotebook={datatype.groupAnalysis || false}
                    size="xxs"
                    name={datatype?.name || ''}
                    datatypeTags={datatypeTags}
                />
            </Box>
            <Box maxH={`${DATATYPE_NODE_HEIGHT / 4}px`} height={`${DATATYPE_NODE_HEIGHT / 4}px`}>
                <Alert
                    padding={`${DATATYPE_NODE_PADDING / 2}px`}
                    borderRadius="lg"
                    status="success"
                    borderTopRadius={0}
                    maxH={`${DATATYPE_NODE_HEIGHT / 4}px`}
                    height={`${DATATYPE_NODE_HEIGHT / 4}px`}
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
    );
}

export default FlowchartDatatype;
