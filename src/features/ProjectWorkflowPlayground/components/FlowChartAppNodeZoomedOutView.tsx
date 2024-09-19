import DonutChart, { buildStatusSegements } from '@/components/DonutChart';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.helpers';
import { FlowchartNodeType, IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { IApp } from '@/models/App.model';
import { Box, Heading } from '@chakra-ui/react';
import { useEffect, useMemo } from 'react';
import { Handle, Position, useUpdateNodeInternals } from 'reactflow';

const WIDTH = getWidth(FlowchartNodeType.AppNode);
const HEIGHT = getHeight(FlowchartNodeType.AppNode);

function FlowchartAppNodeZoomedOutView({
    nodeId,
    tasks,
    app,
}: {
    nodeId: string;
    tasks: IFlowchartTask[];
    app?: IApp | null;
}) {
    const updateNodeInternals = useUpdateNodeInternals();

    useEffect(() => {
        updateNodeInternals(nodeId);
    }, [nodeId, updateNodeInternals]);

    const runProgress = useMemo(() => {
        return buildStatusSegements(tasks.map((task) => task.status).filter((x) => !!x));
    }, [tasks]);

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
                bottom="190"
                display="flex"
                justifyContent="center"
                flexDirection="column"
                textAlign="center"
                alignItems="center"
            >
                <Heading fontSize="3rem">{app?.name || ''}</Heading>
            </Box>
            <Handle style={{ zIndex: 999 }} type="target" id={`${nodeId}:input`} position={Position.Left} />
            <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                width={WIDTH}
                className="zoomed-out-app-node-container"
                height={HEIGHT}
                borderRadius="50%"
                bgColor="gray.600"
                color="white"
            >
                <DonutChart height="250px" fontSize="50px" width="250px" segments={runProgress} />
            </Box>
            <Handle style={{ zIndex: 999 }} type="source" id={`${nodeId}:output`} position={Position.Right} />
        </>
    );
}

export default FlowchartAppNodeZoomedOutView;
