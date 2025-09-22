import { ENodeType, IPlaygroundTaskNodeData } from '@/components/Flowchart/Flowchart.types';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.utils';
import { appQueries } from '@/hooks/appQueries';
import useTaskStatusColor from '@/hooks/useTaskStatusColor';
import { Box, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Handle, NodeProps, Position, useUpdateNodeInternals } from 'reactflow';
import TaskStatusIcon from '../TaskStatusIcon';
import './Flowchart.styles.css';

const WIDTH = getWidth(ENodeType.TASK_OR_RULE);
const HEIGHT = getHeight(ENodeType.TASK_OR_RULE);

function FlowchartPlaygroundTaskNode(props: NodeProps<IPlaygroundTaskNodeData>) {
    const { id, data } = props;
    const { data: app, isLoading, isError } = useQuery(appQueries.detail(data.task.config?._app));
    const updateNodeInternals = useUpdateNodeInternals();

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals, app]);

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals]);

    const { pastelColor } = useTaskStatusColor(data.task.status);

    const subjectSessions = useMemo(() => {
        if (!data.task.config?._inputs) return [];
        return data.task.config?._inputs?.map((input) => ({
            subject: input.meta?.subject,
            session: input.meta?.session,
        }));
    }, [data.task.config]);

    if (isError) {
        return (
            <>
                <Handle style={{ zIndex: 999 }} type="target" id={`${id}:input`} position={Position.Left} />
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: WIDTH,
                        height: HEIGHT,
                        backgroundColor: 'error.main',
                        color: 'white',
                    }}
                    className="playground-task-node-container"
                >
                    <Box position="absolute">
                        <AlertTriangle size={100} />
                    </Box>
                </Box>
                <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
            </>
        );
    }

    if (isLoading) {
        return (
            <>
                <Handle style={{ zIndex: 999 }} type="target" id={`${id}:input`} position={Position.Left} />
                <Skeleton variant="circular" width={WIDTH} height={HEIGHT} />
                <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
            </>
        );
    }

    return (
        <>
            <Box
                sx={{
                    width: '450px',
                    maxWidth: '450px',
                    whiteSpace: 'wrap',
                    marginBottom: '10px',
                    backgroundColor: 'primary',
                    position: 'absolute',
                    left: -125,
                    bottom: 220,
                    display: 'flex',
                    justifyContent: 'center',
                    flexDirection: 'column',
                    textAlign: 'center',
                    alignItems: 'center',
                }}
            >
                <Typography fontSize="3rem">{app?.name || ''}</Typography>
                <Typography fontSize="2rem" sx={{ color: 'gray' }}>
                    {subjectSessions
                        .map(
                            (subjectSession) =>
                                `${subjectSession.subject}${subjectSession.session ? `/${subjectSession.session}` : ''}`
                        )
                        .join(', ')}
                </Typography>
            </Box>
            <Handle style={{ zIndex: 999 }} type="target" id={`${id}:input`} position={Position.Left} />
            <Box
                sx={{
                    backgroundColor: pastelColor,
                    boxSizing: 'content-box',
                }}
                width={WIDTH}
                height={HEIGHT}
                className="playground-task-node-container"
            >
                <TaskStatusIcon status={data.task.status} iconSize={150} />
            </Box>
            <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
        </>
    );
}

export default FlowchartPlaygroundTaskNode;
