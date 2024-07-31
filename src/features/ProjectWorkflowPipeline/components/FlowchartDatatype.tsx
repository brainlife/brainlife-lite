import { Box, Skeleton, Text } from '@chakra-ui/react';
import {
    DATATYPE_NODE_HEIGHT,
    DATATYPE_NODE_WIDTH,
    DATATYPE_NODE_PADDING,
    INodeDatatypeData,
} from '../ProjectWorkflow.types';
import FlowchartDatatypeNodeDatatypeTags from './FlowchartDatatypeNodeDatatypeTags';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { AlertCircle } from 'lucide-react';
import { legacyBrainlifeStringToColor } from '@/components/Datatype';
import { useMemo } from 'react';
import './FlowchartNode.styles.css';
import { NodeProps } from 'reactflow';
import { formatDatatypeToShortName } from '@/features/ProjectWorkflowData/ProjectWorkflowData.helpers';

function FlowchartDatatype(props: NodeProps<INodeDatatypeData>) {
    const { data: datatype, isLoading, isError } = useGetDataTypeById(props.data.datatypeId);

    const computedColor = useMemo(() => {
        return legacyBrainlifeStringToColor(datatype?.name || '');
    }, [datatype?.name]);

    const datatypeName = useMemo(() => {
        return formatDatatypeToShortName(datatype?.name || '');
    }, [datatype?.name]);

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
            padding={`${DATATYPE_NODE_PADDING / 2}px`}
            className="datatype-node-container"
            bgColor="gray.100"
        >
            <Text fontSize="8px" noOfLines={2} color={computedColor}>
                {datatypeName || ''}
            </Text>
            <Box overflowY="auto" height={`${DATATYPE_NODE_HEIGHT - 20}px`}>
                <FlowchartDatatypeNodeDatatypeTags datatypeTags={props.data.datatypeTags || []} />
            </Box>
        </Box>
    );
}

export default FlowchartDatatype;
