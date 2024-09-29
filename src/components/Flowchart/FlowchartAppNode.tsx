import DonutChart, { buildStatusSegements } from '@/components/DonutChart';
import { ENodeType, INodeAppData } from '@/components/Flowchart/Flowchart.types';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.utils';
import { useGetPrimaryTasksForAppIdentifier } from '@/components/Flowchart/store/Flowchart.store.getters';
import useGetAppById from '@/hooks/useGetAppById';
import { WarningIcon } from '@chakra-ui/icons';
import { Box, Heading, Icon, SkeletonCircle } from '@chakra-ui/react';
import { useEffect, useMemo } from 'react';
import { Handle, NodeProps, Position, useUpdateNodeInternals } from 'reactflow';

const WIDTH = getWidth(ENodeType.APP);
const HEIGHT = getHeight(ENodeType.APP);

function FlowchartAppNode(props: NodeProps<INodeAppData>) {
    const { id, data } = props;
    const { data: app, isLoading, isError } = useGetAppById(data.appId);
    const updateNodeInternals = useUpdateNodeInternals();

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals, app]);

    const tasks = useGetPrimaryTasksForAppIdentifier(data.appRuleIdentifier);

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals]);

    const runProgress = useMemo(() => {
        return buildStatusSegements(tasks.map((task) => task.status).filter((x) => !!x));
    }, [tasks]);

    if (isError) {
        return (
            <>
                <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    width={WIDTH}
                    className="zoomed-out-app-node-container"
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

    if (isLoading) {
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
                display="flex"
                alignItems="center"
                justifyContent="center"
                width={WIDTH}
                className="zoomed-out-app-node-container"
                height={HEIGHT}
                borderRadius="50%"
                bgColor="blue.700"
                color="white"
            >
                <DonutChart height="250px" fontSize="50px" width="250px" segments={runProgress} />
            </Box>
            <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
        </>
    );
}

export default FlowchartAppNode;
