import AvatarBrainlife from '@/components/Avatar/AvatarBrainlife';
import PipelineAppNodeIO from '@/features/ProjectProcessingPipeline/components/PipelineAppNodeIO';
import { APP_NODE_HEIGHT, APP_NODE_WIDTH } from '@/features/ProjectProcessEditor/hooks/useProcessEditorGraph.defs';
import type { IProcessEditorAppNodeData } from '@/features/ProjectProcessEditor/processEditor.types';
import { appQueries } from '@/domains/app/appQueries';
import useTaskStatusColor from '@/domains/task/useTaskStatusColor';
import { Box, Icon, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import { useEffect } from 'react';
import { NodeProps, useUpdateNodeInternals } from 'reactflow';
import ProcessEditorNodeHandles from './ProcessEditorNodeHandles';

const containerSx = {
    width: APP_NODE_WIDTH,
    height: APP_NODE_HEIGHT,
    position: 'relative',
    overflow: 'visible',
} as const;

function ProcessEditorAppNode(props: NodeProps<IProcessEditorAppNodeData>) {
    const { id, data, selected } = props;
    const {
        data: app,
        isLoading,
        isError,
    } = useQuery({
        ...appQueries.detail(data.appId),
        enabled: !!data.appId,
    });
    const updateNodeInternals = useUpdateNodeInternals();
    const { muiPaletteColor, pastelColor } = useTaskStatusColor(data.task.status);
    const handles = data.handles ?? [];
    const handleBorderColor = isError || isLoading ? 'lightgray' : selected ? '#0d47a1' : '#1a1a1a';

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals, data.handles]);

    const statusLabel = data.task.status || 'unknown';

    return (
        <Box sx={containerSx}>
            <ProcessEditorNodeHandles handles={handles} borderColor={handleBorderColor} />
            {isError ? (
                <Stack
                    alignItems="center"
                    justifyContent="center"
                    spacing={1}
                    sx={{
                        width: 1,
                        height: 1,
                        borderRadius: 3,
                        bgcolor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'error.main',
                    }}
                >
                    <Icon sx={{ fontSize: '2rem', color: 'error.main' }}>
                        <AlertTriangle />
                    </Icon>
                    <Typography fontSize="1.1rem" color="text.secondary">
                        Failed to load
                    </Typography>
                </Stack>
            ) : isLoading ? (
                <Skeleton variant="rounded" width={APP_NODE_WIDTH} height={APP_NODE_HEIGHT} sx={{ borderRadius: 3 }} />
            ) : (
                <Stack
                    sx={{
                        width: APP_NODE_WIDTH,
                        height: APP_NODE_HEIGHT,
                        position: 'relative',
                        boxSizing: 'border-box',
                        borderRadius: 3,
                        cursor: 'pointer',
                        overflow: 'visible',
                        border: '3px solid',
                        bgcolor: 'background.paper',
                        borderColor: selected ? 'blue.900' : `${muiPaletteColor}.main`,
                        transition: 'border-color 120ms ease, box-shadow 120ms ease',
                        boxShadow: selected ? 4 : 0,
                        '&:hover': {
                            borderColor: 'blue.900',
                            bgcolor: 'surfaceMuted',
                        },
                    }}
                >
                    <Stack
                        flex={1}
                        alignItems="center"
                        justifyContent="center"
                        spacing={1.25}
                        px={1}
                        boxSizing="border-box"
                        py={2}
                        minHeight={0}
                        overflow="hidden"
                        borderRadius="inherit"
                    >
                        <AvatarBrainlife
                            {...app}
                            alt={app?.name || 'App'}
                            avatarProps={{
                                sx: { width: 64, height: 64, flexShrink: 0 },
                                variant: 'rounded',
                            }}
                        />
                        <Typography
                            textAlign="center"
                            width={1}
                            sx={{
                                fontSize: '1.2rem',
                                fontWeight: 700,
                                lineHeight: 1.25,
                                letterSpacing: '-0.015em',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                wordBreak: 'break-word',
                                flexShrink: 0,
                            }}
                        >
                            {app?.name || data.task.name || data.task.service || 'App'}
                        </Typography>
                        <PipelineAppNodeIO inputs={app?.inputs ?? []} outputs={app?.outputs ?? []} />
                    </Stack>
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        px={2}
                        py={0.9}
                        borderTop={1}
                        borderColor="divider"
                        sx={(theme) => ({
                            borderBottomLeftRadius: 12,
                            borderBottomRightRadius: 12,
                            backgroundColor: `${pastelColor}`,
                            // the pastel is a light-mode tint; in dark mode keep the status hue but let the card show through
                            ...theme.applyStyles('dark', {
                                backgroundColor: pastelColor
                                    ? `color-mix(in srgb, ${pastelColor} 20%, transparent)`
                                    : 'var(--mui-palette-surfaceMuted)',
                            }),
                        })}
                    >
                        <Typography
                            sx={{ fontSize: 'body2.fontSize', textTransform: 'uppercase', color: 'text.disabled' }}
                        >
                            App
                        </Typography>
                        <Typography
                            sx={{
                                fontSize: 'body2.fontSize',
                                textTransform: 'uppercase',
                                fontWeight: 700,
                                color: `${muiPaletteColor}.dark`,
                            }}
                        >
                            {statusLabel}
                        </Typography>
                    </Stack>
                </Stack>
            )}
        </Box>
    );
}

export default ProcessEditorAppNode;
