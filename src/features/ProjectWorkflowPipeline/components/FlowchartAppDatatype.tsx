import { legacyBrainlifeStringToColor } from '@/components/Datatype';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { Box, Heading, Skeleton, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { DATATYPE_NODE_HEIGHT, DATATYPE_NODE_PADDING, DATATYPE_NODE_WIDTH } from '../ProjectWorkflow.types';
import FlowchartDatatypeNodeDatatypeTags from './FlowchartDatatypeNodeDatatypeTags';
import { formatDatatypeToShortName } from '@/features/ProjectWorkflowData/ProjectWorkflowData.helpers';

function FlowchartAppDatatype({
    isInputOrOutput,
    datatypeId,
    datatypeTags,
}: {
    isInputOrOutput: 'input' | 'output';
    datatypeTags: string[];
    datatypeId: string;
}) {
    const { data, isLoading, isError } = useGetDataTypeById(datatypeId as string);
    const computedColor = useMemo(() => {
        return legacyBrainlifeStringToColor(data?.name || '');
    }, [data?.name]);

    const shortName = useMemo(() => {
        return formatDatatypeToShortName(data?.name || '');
    }, [data?.name]);

    if (isLoading) {
        return (
            <Skeleton
                borderTopRightRadius={isInputOrOutput === 'input' ? 'md' : '0'}
                borderTopLeftRadius={isInputOrOutput === 'output' ? 'md' : '0'}
                borderBottomRightRadius={isInputOrOutput === 'input' ? 'md' : '0'}
                borderBottomLeftRadius={isInputOrOutput === 'output' ? 'md' : '0'}
                height={DATATYPE_NODE_HEIGHT + 'px'}
                width={`${DATATYPE_NODE_WIDTH}px`}
            />
        );
    }

    if (isError) {
        return (
            <Box
                borderTopRightRadius={isInputOrOutput === 'input' ? 'md' : '0'}
                borderTopLeftRadius={isInputOrOutput === 'output' ? 'md' : '0'}
                borderBottomRightRadius={isInputOrOutput === 'input' ? 'md' : '0'}
                borderBottomLeftRadius={isInputOrOutput === 'output' ? 'md' : '0'}
                height={DATATYPE_NODE_HEIGHT + 'px'}
                width={`${DATATYPE_NODE_WIDTH}px`}
                bgColor="error"
                display="flex"
                alignItems="center"
            >
                <Text color="white" textAlign="center" fontSize="8px">
                    There was an error getting the datatype
                </Text>
            </Box>
        );
    }

    return (
        <Box
            zIndex={2}
            height={DATATYPE_NODE_HEIGHT + 'px'}
            width={`${DATATYPE_NODE_WIDTH}px`}
            p={DATATYPE_NODE_PADDING / 2 + 'px'}
            bgColor="gray.100"
            borderTopRightRadius={isInputOrOutput === 'input' ? 'md' : '0'}
            borderTopLeftRadius={isInputOrOutput === 'output' ? 'md' : '0'}
            borderBottomRightRadius={isInputOrOutput === 'input' ? 'md' : '0'}
            borderBottomLeftRadius={isInputOrOutput === 'output' ? 'md' : '0'}
            marginBottom={`${DATATYPE_NODE_PADDING}px`}
        >
            <Heading fontSize="8px" color={computedColor}>
                {shortName}
                <br />
                {data?._id}
            </Heading>
            <Box overflowY="auto" height={`${DATATYPE_NODE_HEIGHT - 20}px`}>
                <FlowchartDatatypeNodeDatatypeTags datatypeTags={datatypeTags || []} />
            </Box>
        </Box>
    );
}

export default FlowchartAppDatatype;
