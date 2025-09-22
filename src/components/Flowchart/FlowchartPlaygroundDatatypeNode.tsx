import { ENodeType, IPlaygroundDatatypeNodeData } from '@/components/Flowchart/Flowchart.types';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.utils';
import { taskQueries } from '@/hooks/taskQueries';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import useTaskStatusColor from '@/hooks/useTaskStatusColor';
import { getId } from '@/utils/common';
import { Box, Skeleton } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Handle, NodeProps, Position } from 'reactflow';
import Datatype from '../Datatype';
import './Flowchart.styles.css';
import { useMemo } from 'react';
import { ITaskInput } from '@/models/Instance.model';

const WIDTH = getWidth(ENodeType.DATATYPE);
const HEIGHT = getHeight(ENodeType.DATATYPE);

function FlowchartPlaygroundDatatypeNode({ data, id }: NodeProps<IPlaygroundDatatypeNodeData>) {
    const { data: datatype } = useGetDataTypeById(getId(data?.config.datatype));
    const { data: task, isLoading: getTaskIsLoading } = useQuery(taskQueries.detail(data.taskId));

    const inputTaskId = useMemo(() => {
        if (data.isOutput) return undefined;
        return (data.config as ITaskInput)?.task_id;
    }, [data.config, data.isOutput]);
    const { data: inputTask, isLoading: getInputTaskIsLoading } = useQuery(taskQueries.detail(inputTaskId));

    // if input task exists, this is an input. Use that status instead
    const { muiPaletteColor } = useTaskStatusColor(inputTask?.status ?? task?.status);

    if (getTaskIsLoading || !task || getInputTaskIsLoading) {
        return (
            <>
                <Handle style={{ zIndex: 999 }} type="target" id={`${id}:input`} position={Position.Left} />
                <Skeleton width={WIDTH} height={HEIGHT} variant="circular" />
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
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                    marginBottom: '25px',
                    position: 'absolute',
                    left: -170,
                    bottom: 100,
                    display: 'flex',
                    justifyContent: 'center',
                    flexDirection: 'column',
                    alignItems: 'center',
                }}
            >
                <Datatype
                    size="xl"
                    displayMode="multi-line"
                    name={datatype?.name || ''}
                    annotations={[]}
                    useShortName
                    supportsGroupAnalysis={datatype?.groupAnalysis || false}
                    datatypeTags={data?.config?.datatype_tags || []}
                />
            </Box>
            <Handle style={{ zIndex: 999 }} type="target" id={`${id}:input`} position={Position.Left} />
            <Box
                width={WIDTH}
                height={HEIGHT}
                className="playground-datatype-node-container"
                sx={{
                    backgroundColor: `${muiPaletteColor}.light`,
                }}
            ></Box>

            <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
        </>
    );
}

export default FlowchartPlaygroundDatatypeNode;
