import Datatype from '@/domains/datatype/Datatype';
import { legacyBrainlifeStringToColor } from '@/domains/datatype/datatypeDisplay';
import DataStatusIcon from '@/composites/DataStatusIcon';
import { DATA_NODE_HEIGHT, DATA_NODE_WIDTH } from '@/domains/instance/useProcessEditorGraph.defs';
import type { IProcessEditorDataNodeData } from '@/domains/instance/ProcessGraph.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import { formatSubjectSession } from '@/domains/dataset/Dataset.helpers';
import { Box, Stack, Typography } from '@mui/material';
import { useEffect } from 'react';
import { NodeProps, useUpdateNodeInternals } from 'reactflow';
import ProcessEditorNodeHandles from './ProcessEditorNodeHandles';

function ProcessEditorDataNode(props: NodeProps<IProcessEditorDataNodeData>) {
    const { id, data, selected } = props;
    const updateNodeInternals = useUpdateNodeInternals();
    const handles = data.handles ?? [];
    const datatypeName = data.datatype?.name || 'Data';
    const color = datatypeName ? legacyBrainlifeStringToColor(datatypeName) : '#90caf9';
    const archived = data.isArchived;
    const subjectSession = formatSubjectSession(data.subject, data.session);

    const sourceFailed = data.producerStatus === ETaskStatus.FAILED;
    let borderColor = sourceFailed ? 'red.400' : color;
    if (selected) borderColor = 'blue.900';

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals, data.handles]);

    return (
        <Box
            sx={{
                width: DATA_NODE_WIDTH,
                height: DATA_NODE_HEIGHT,
                position: 'relative',
                overflow: 'visible',
                opacity: data.isArchived ? 1 : 0.4,
            }}
        >
            <ProcessEditorNodeHandles handles={handles} borderColor={color} />
            <Stack
                sx={{
                    width: DATA_NODE_WIDTH,
                    height: DATA_NODE_HEIGHT,
                    position: 'relative',
                    boxSizing: 'border-box',
                    borderRadius: 2.5,
                    cursor: 'pointer',
                    overflow: 'visible',
                    backgroundColor: sourceFailed ? 'red.50' : 'background.paper',
                    border: !selected && sourceFailed ? '3px dashed' : '3px solid',
                    borderColor,
                    boxShadow: selected ? 3 : 0,
                    transition: 'border-color 120ms ease, box-shadow 120ms ease, opacity 120ms ease',
                    '&:hover': {
                        borderColor: 'blue.900',
                        opacity: 1,
                    },
                }}
            >
                <Stack flex={1} spacing={0.75} px={1} py={1} minHeight={0}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={0.5}>
                        {subjectSession ? (
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                noWrap
                                title={subjectSession}
                                sx={{ fontSize: 'body2.fontSize' }}
                            >
                                {subjectSession}
                            </Typography>
                        ) : null}
                        <DataStatusIcon
                            datasetStatus={data.dataset?.status}
                            shouldArchive={data.shouldArchive}
                            shouldValidate={data.shouldValidate}
                            runStatus={data.producerStatus}
                            archiveStatus={data.archiveStatus}
                            validateStatus={data.validatorStatus}
                        />
                    </Stack>
                    <Datatype
                        size="md"
                        name={datatypeName}
                        datatypeTags={data.datatypeTags}
                        annotations={data.annotations}
                        useShortName
                        supportsGroupAnalysis={data.datatype?.groupAnalysis || false}
                        supportsValidation={!!data.datatype?.validator}
                    />
                </Stack>
                <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    px={1.5}
                    py={0.9}
                    borderTop={1}
                    borderColor="divider"
                    sx={{
                        borderBottomLeftRadius: 10,
                        borderBottomRightRadius: 10,
                        backgroundColor: 'surfaceMuted',
                    }}
                >
                    <Typography sx={{ fontSize: 'body2.fontSize', textTransform: 'uppercase', color: 'text.disabled' }}>
                        Data
                    </Typography>
                    <Typography
                        sx={{
                            fontSize: 'caption.fontSize',
                            textTransform: 'uppercase',
                            fontWeight: 700,
                            color: archived ? 'success.dark' : 'text.secondary',
                        }}
                    >
                        {archived ? 'Saved' : 'Not saved'}
                    </Typography>
                </Stack>
            </Stack>
        </Box>
    );
}

export default ProcessEditorDataNode;
