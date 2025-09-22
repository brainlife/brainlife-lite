import { ENodeType, IPipelineDatatypeNodeData } from '@/components/Flowchart/Flowchart.types';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.utils';
import { datasetQueries } from '@/hooks/datasetQueries';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { datatypesAreCompatible } from '@/utils/Datatype.helpers';
import { getId } from '@/utils/common';
import { Box, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Handle, NodeProps, Position } from 'reactflow';
import Datatype from '../Datatype';

const WIDTH = getWidth(ENodeType.DATATYPE);
const HEIGHT = getHeight(ENodeType.DATATYPE);

function FlowchartPipelineDatatypeNode({ data, id }: NodeProps<IPipelineDatatypeNodeData>) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: datatype, isLoading: isLoadingDatatype } = useGetDataTypeById(data?.datatypeId);
    const { data: datasets, isLoading: isLoadingDatasets } = useQuery(datasetQueries.project.id(projectId, undefined));

    const compatibleDatasets = useMemo(() => {
        return datasets?.datasets.filter((dataset) => {
            const datatypeToCompare = { datatype: getId(dataset.datatype), datatypeTags: dataset.datatype_tags };
            return datatypesAreCompatible(
                { datatype: data.datatypeId, datatypeTags: data.datatypeTags },
                datatypeToCompare,
                true
            );
        });
    }, [datasets, data]);

    if (isLoadingDatasets || isLoadingDatatype) {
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
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                    marginBottom: '25px',
                    position: 'absolute',
                    left: -175,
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
                    supportsValidation={!!datatype?.validator || false}
                    name={datatype?.name || ''}
                    useShortName
                    supportsGroupAnalysis={datatype?.groupAnalysis || false}
                    datatypeTags={data?.datatypeTags || []}
                    annotations={[]}
                    datatypesPass={data?.datatypeTagsPass}
                />
            </Box>
            <Handle style={{ zIndex: 999 }} type="target" id={`${id}:input`} position={Position.Left} />
            <Box width={WIDTH} height={HEIGHT} className="pipeline-datatype-node-container">
                <Box position="absolute">
                    <Typography fontSize="2rem" color="gray.500">
                        {compatibleDatasets?.length ?? 0}
                    </Typography>
                </Box>
            </Box>

            <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
        </>
    );
}

export default FlowchartPipelineDatatypeNode;
