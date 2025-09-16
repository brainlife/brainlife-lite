import DonutChart, { IDonutChartSegment } from '@/components/DonutChart';
import { ENodeType, INodeAppData } from '@/components/Flowchart/Flowchart.types';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.utils';
import { useGetRuleByRuleId } from '@/components/Flowchart/store/Flowchart.store.getters';
import { appQueries } from '@/hooks/appQueries';
import { WarningIcon } from '@chakra-ui/icons';
import { Box, Heading, Icon, SkeletonCircle, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Handle, NodeProps, Position, useUpdateNodeInternals } from 'reactflow';

const WIDTH = getWidth(ENodeType.APP);
const HEIGHT = getHeight(ENodeType.APP);

function PipelineFlowchartAppNode(props: NodeProps<INodeAppData>) {
    const { id, data } = props;
    const { data: app, isLoading, isError } = useQuery(appQueries.detail(data.appId));
    const updateNodeInternals = useUpdateNodeInternals();
    const rule = useGetRuleByRuleId(data?.ruleId);

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals, app]);

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals]);

    const numReadyForProcessing =
        (rule?.stats?.tasks?.requested || 0) +
        (rule?.stats?.tasks?.running || 0) +
        (rule?.stats?.tasks?.running_sync || 0);
    const numProcessing = (rule?.stats?.tasks?.running || 0) + (rule?.stats?.tasks?.running_sync || 0);
    const numComplete = rule?.stats?.tasks?.finished || 0;
    const statsAsList: IDonutChartSegment[] = [
        {
            label: 'Complete',
            value: numComplete,
            color: '#28a745',
        },
        {
            label: 'Processing/Ready For Processing',
            value: numProcessing,
            color: '#007bff',
        },
        {
            label: 'Requested',
            value: numReadyForProcessing,
            color: '#50bfff',
        },
        {
            label: 'Error',
            value: rule?.stats?.tasks?.failed || 0,
            color: '#dc3545',
        },
        {
            label: 'Waiting',
            value: rule?.stats?.counts?.waiting || 0,
            color: 'var(--mui-palette-warning-main)',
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
                color="blue.500"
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
                bgColor={rule.active ? 'blue.500 !important' : 'blue.700 !important'}
            >
                {!rule.active && (
                    <Box position="absolute">
                        <Text fontSize="1.8rem" color="gray.300">
                            INACTIVE
                        </Text>
                    </Box>
                )}
                <DonutChart height="250px" fontSize="50px" width="250px" segments={statsAsList} />
            </Box>

            <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
        </>
    );
}

export default PipelineFlowchartAppNode;
