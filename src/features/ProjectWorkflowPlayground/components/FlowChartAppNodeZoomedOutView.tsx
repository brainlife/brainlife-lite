import { Box, Heading } from '@chakra-ui/react';
import { Handle, Position, useUpdateNodeInternals } from 'reactflow';
import { IApp } from '@/models/App.model';
import { FlowchartNodeType } from '../ProjectWorkflow.types';
import { useEffect } from 'react';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { getHeight, getWidth } from './Flowchart.helpers';
import { getTaskStatusColorsAndIcon } from './TaskStatus';

const WIDTH = getWidth(FlowchartNodeType.AppNode);
const HEIGHT = getHeight(FlowchartNodeType.AppNode);

function FlowchartAppNodeZoomedOutView(props: { nodeId: string; task: ITask; app?: IApp | null }) {
    const { nodeId, task, app } = props;
    const updateNodeInternals = useUpdateNodeInternals();

    useEffect(() => {
        updateNodeInternals(nodeId);
    }, [nodeId, updateNodeInternals]);

    const { icon, alertColor } = getTaskStatusColorsAndIcon(task.status || ETaskStatus.EMPTY, '150px');

    return (
        <>
            <Box
                width="600px"
                maxW="1000px"
                whiteSpace="nowrap"
                marginBottom="10px"
                color="primary"
                position="absolute"
                left={-200}
                bottom="190"
                display="flex"
                justifyContent="center"
                flexDirection="column"
                alignItems="center"
            >
                <Heading fontSize="3rem">{app?.name || ''}</Heading>
                <Heading color={alertColor} fontSize="2rem" textTransform="uppercase">
                    {task.status || ''}
                </Heading>
            </Box>
            <Handle style={{ zIndex: 999 }} type="target" id={`${nodeId}:input`} position={Position.Left} />
            <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                width={WIDTH}
                className="zoomed-out-app-node-container"
                height={HEIGHT}
                bgColor={alertColor}
                borderRadius="50%"
                color="white"
            >
                {icon}
            </Box>
            <Handle style={{ zIndex: 999 }} type="source" id={`${nodeId}:output`} position={Position.Right} />
        </>
    );
}

export default FlowchartAppNodeZoomedOutView;
