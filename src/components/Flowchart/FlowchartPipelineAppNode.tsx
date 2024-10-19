import DonutChart, { IDonutChartSegment } from '@/components/DonutChart';
import { ENodeType, INodeAppData } from '@/components/Flowchart/Flowchart.types';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.utils';
import { useGetRuleByRuleId } from '@/components/Flowchart/store/Flowchart.store.getters';
import useGetAppById from '@/hooks/useGetAppById';
import { WarningIcon } from '@chakra-ui/icons';
import { Box, Heading, Icon, SkeletonCircle, Text } from '@chakra-ui/react';
import { useEffect } from 'react';
import { Handle, NodeProps, Position, useUpdateNodeInternals } from 'reactflow';

const WIDTH = getWidth(ENodeType.APP);
const HEIGHT = getHeight(ENodeType.APP);

function PipelineFlowchartAppNode(props: NodeProps<INodeAppData>) {
    const { id, data } = props;
    const { data: app, isLoading, isError } = useGetAppById(data.appId);
    const updateNodeInternals = useUpdateNodeInternals();
    const rule = useGetRuleByRuleId(data?.ruleId);

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals, app]);

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals]);

    const numRunning =
        (rule?.stats?.counts?.running || 0) - (rule?.stats?.tasks?.failed || 0) - (rule?.stats?.tasks?.requested || 0);
    const statsAsList: IDonutChartSegment[] = [
        {
            label: 'Complete',
            value: rule?.stats?.counts?.archived || 0,
            color: '#28a745',
        },
        {
            label: 'Running',
            value: numRunning < 0 ? 0 : numRunning,
            color: '#007bff',
        },
        {
            label: 'Failed',
            value: rule?.stats?.tasks?.failed || 0,
            color: '#dc3545',
        },
        {
            label: 'Waiting',
            value: (rule?.stats?.counts?.waiting || 0) + (rule?.stats?.tasks?.requested || 0),
            color: 'lightgray',
        },
    ];
    if (isError) {
        return (
            <>
                <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    width={WIDTH}
                    className="app-node-container"
                    height={HEIGHT}
                    borderRadius="50%"
                    bgColor="error"
                    color="white"
                >
                    <Box position="absolute">
                        <Icon fontSize="5rem">
                            <WarningIcon />
                        </Icon>
                    </Box>
                </Box>
            </>
        );
    }

    if (isLoading || !rule) {
        return (
            <>
                <Handle style={{ zIndex: 999 }} type="target" id={`${id}:input`} position={Position.Left} />
                <SkeletonCircle width={WIDTH} height={HEIGHT} />
                <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
            </>
        );
    }

    return (
        <>
            <Box
                width="450px"
                maxW="450px"
                whiteSpace="wrap"
                marginBottom="10px"
                color="primary"
                position="absolute"
                left={-125}
                bottom="220"
                display="flex"
                justifyContent="center"
                flexDirection="column"
                textAlign="center"
                alignItems="center"
            >
                <Heading fontSize="3rem">{app?.name || ''}</Heading>
            </Box>
            <Handle style={{ zIndex: 999 }} type="target" id={`${id}:input`} position={Position.Left} />
            <Box
                width={WIDTH}
                height={HEIGHT}
                className="app-node-container"
                bgColor={rule.active ? 'gray.600 !important' : 'gray.400 !important'}
            >
                <Box position="absolute">
                    <Text fontSize="1.5rem" color="gray.600">
                        INACTIVE
                    </Text>
                </Box>
                <DonutChart height="250px" fontSize="50px" width="250px" segments={statsAsList} />
            </Box>
            <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
        </>
    );
}

export default PipelineFlowchartAppNode;
