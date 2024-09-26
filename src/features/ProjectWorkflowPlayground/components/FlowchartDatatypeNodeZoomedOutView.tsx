import Datatype from '@/components/Datatype';
import DonutChart, { buildStatusSegements } from '@/components/DonutChart';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.helpers';
import { FlowchartNodeType, INodeDatatypeData } from '@/components/Flowchart/Flowchart.types';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { Box } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Handle, NodeProps, Position } from 'reactflow';
import { useGetStoreTasksByTaskIds, useGetTaskDataByDataTypeIdentifier } from '../store/Playground.store';

const WIDTH = getWidth(FlowchartNodeType.DatatypeNode);
const HEIGHT = getHeight(FlowchartNodeType.DatatypeNode);

function FlowchartDatatypeNodeZoomedOutView({ data, id }: NodeProps<INodeDatatypeData>) {
    const { data: datatype } = useGetDataTypeById(data?.datatypeId);
    const taskData = useGetTaskDataByDataTypeIdentifier(data.datatypeIdentifier);
    const mappedTasks = useGetStoreTasksByTaskIds(
        taskData.map((t) => {
            if (t.dtaTaskId) return t.dtaTaskId;
            if (t.dtvTaskId) return t.dtvTaskId;
            if (t.taskId) return t.taskId;
            return '';
        })
    );

    const runProgress = useMemo(() => {
        return buildStatusSegements(mappedTasks.map((task) => task?.status).filter((x) => !!x));
    }, [mappedTasks]);

    return (
        <>
            <Box
                width="450px"
                maxW="450px"
                textAlign="center"
                whiteSpace="nowrap"
                marginBottom="25px"
                position="absolute"
                left={-175}
                bottom="100"
                display="flex"
                justifyContent="center"
                flexDirection="column"
                alignItems="center"
            >
                <Datatype
                    size="xl"
                    noOfLines={10}
                    validator={!!datatype?.validator || false}
                    name={datatype?.name || ''}
                    supportsJupyterNotebook={datatype?.groupAnalysis || false}
                    datatypeTags={data?.datatypeTags || []}
                />
            </Box>
            <Handle style={{ zIndex: 999 }} type="target" id={`${id}:input`} position={Position.Left} />
            <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                width={WIDTH}
                className="zoomed-out-datatype-node-container"
                height={HEIGHT}
                bgColor="gray.300"
                borderRadius="50%"
                color="white"
            >
                <div style={{ marginTop: '2px', marginLeft: '1px' }}>
                    <DonutChart height="145px" fontSize="30px" width="145px" segments={runProgress} />
                </div>
            </Box>

            <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
        </>
    );
}

export default FlowchartDatatypeNodeZoomedOutView;
