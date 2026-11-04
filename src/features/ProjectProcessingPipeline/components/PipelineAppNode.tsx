import AvatarBrainlife from '@/components/Avatar/AvatarBrainlife';
import PipelineAppNodeActions from '@/features/ProjectProcessingPipeline/components/PipelineAppNodeActions';
import PipelineAppNodeHandles from '@/features/ProjectProcessingPipeline/components/PipelineAppNodeHandles';
import PipelineAppNodeIO from '@/features/ProjectProcessingPipeline/components/PipelineAppNodeIO';
import { APP_NODE_HEIGHT, APP_NODE_WIDTH } from '@/features/ProjectProcessingPipeline/hooks/usePipelineGraph.defs';
import type { IPipelineAppNodeData } from '@/features/ProjectProcessingPipeline/pipeline.types';
import { appQueries } from '@/hooks/appQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import { Box, Chip, Icon, Skeleton, Stack, SxProps, Theme, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import { useEffect } from 'react';
import { NodeProps, useUpdateNodeInternals } from 'reactflow';

const containerSx = {
    width: APP_NODE_WIDTH,
    height: APP_NODE_HEIGHT,
    position: 'relative',
    overflow: 'visible',
} as const;

const cardFooterText: SxProps<Theme> = {
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    color: 'text.disabled',
};

const cardBaseSx = {
    width: APP_NODE_WIDTH,
    height: APP_NODE_HEIGHT,
    position: 'relative',
    boxSizing: 'border-box',
    borderRadius: 3,
    cursor: 'pointer',
    // visible so handles can sit on / outside the border; clip content in an inner stack instead
    overflow: 'visible',
    transition: 'border-color 120ms ease, box-shadow 120ms ease, opacity 120ms ease',
} as const;

const activeStyling: SxProps<Theme> = {
    ...cardBaseSx,
    bgcolor: 'background.paper',
    border: '3px solid',
    borderColor: 'grey.900',
    opacity: 1,
    filter: 'none',
    '&:hover': {
        borderColor: 'blue.900',
        bgcolor: 'surfaceMuted',
    },
};

const inactiveStyling: SxProps<Theme> = {
    ...cardBaseSx,
    bgcolor: 'surfaceMuted',
    border: '3px dashed',
    borderColor: 'grey.400',
    opacity: 0.45,
    filter: 'grayscale(0.35)',
    '&:hover': {
        borderColor: 'text.primary',
        opacity: 0.65,
    },
};

function PipelineAppNode(props: NodeProps<IPipelineAppNodeData>) {
    const { id, data } = props;
    const { data: app, isLoading, isError } = useQuery(appQueries.detail(data.appId));
    const updateNodeInternals = useUpdateNodeInternals();
    // A node can represent several rules (same app deduplicated within a rule group)
    const ruleIds = data.ruleIds;
    const rules = useQuery(ruleQueries.by.ids(ruleIds));
    const ruleIsLoading = rules.isLoading;
    // Prefer live rule queries once loaded; fall back to graph-baked active flag
    const numActiveRules = (rules.data ?? []).filter((rule) => rule.active).length;
    const anyRuleActive = numActiveRules > 0;

    const handles = data.handles ?? [];
    const handleBorderColor = anyRuleActive ? '#1a1a1a' : 'lightgray';

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals]);

    if (isError) {
        return (
            <Box sx={containerSx}>
                <PipelineAppNodeHandles handles={handles} borderColor={handleBorderColor} />
                <Stack
                    alignItems="center"
                    justifyContent="center"
                    spacing={1}
                    sx={{
                        width: 1,
                        height: 1,
                        borderRadius: 0.5,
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
            </Box>
        );
    }

    if (isLoading || ruleIsLoading) {
        return (
            <Box sx={containerSx}>
                <PipelineAppNodeHandles handles={handles} borderColor={handleBorderColor} />
                <Skeleton
                    variant="rounded"
                    width={APP_NODE_WIDTH}
                    height={APP_NODE_HEIGHT}
                    sx={{ borderRadius: 0.5 }}
                />
            </Box>
        );
    }

    return (
        <Box className="pipeline-app-node-root" sx={containerSx}>
            <Stack sx={anyRuleActive ? activeStyling : inactiveStyling}>
                <PipelineAppNodeHandles handles={handles} borderColor={handleBorderColor} />
                <Stack
                    flex={1}
                    alignItems="center"
                    justifyContent="center"
                    spacing={1.25}
                    px={1}
                    py={1.5}
                    minHeight={0}
                    overflow="hidden"
                    borderRadius="inherit"
                >
                    <AvatarBrainlife
                        {...app}
                        alt={app?.name || 'App'}
                        avatarProps={{
                            sx: { width: 72, height: 72, opacity: anyRuleActive ? 1 : 0.7, flexShrink: 0 },
                            variant: 'rounded',
                        }}
                    />
                    <Typography
                        textAlign="center"
                        width={1}
                        sx={{
                            fontSize: '1.35rem',
                            fontWeight: anyRuleActive ? 700 : 500,
                            lineHeight: 1.25,
                            letterSpacing: '-0.015em',
                            color: anyRuleActive ? 'text.primary' : 'text.disabled',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            wordBreak: 'break-word',
                            flexShrink: 0,
                        }}
                    >
                        {app?.name || ''}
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
                    borderColor={anyRuleActive ? 'grey.300' : 'divider'}
                    bgcolor={anyRuleActive ? 'grey.50' : 'transparent'}
                    sx={{ borderBottomLeftRadius: 12, borderBottomRightRadius: 12 }}
                >
                    {ruleIds.length > 1 ? (
                        <Chip label={`${ruleIds.length} automations`} size="small" color="primary" />
                    ) : (
                        <Typography sx={{ ...cardFooterText, fontWeight: anyRuleActive ? 600 : 400 }}>
                            {ruleIds.length > 1 ? `${ruleIds.length} automations` : 'Automation'}
                        </Typography>
                    )}
                    <Typography
                        sx={{
                            ...cardFooterText,
                            fontWeight: anyRuleActive ? 700 : 400,
                            color: anyRuleActive ? 'success.dark' : 'text.disabled',
                        }}
                    >
                        {anyRuleActive ? `${numActiveRules}/${ruleIds.length} active` : 'Inactive'}
                    </Typography>
                </Stack>
            </Stack>

            <PipelineAppNodeActions ruleIds={ruleIds} groupId={data.groupId} appGithub={app?.github} />
        </Box>
    );
}

export default PipelineAppNode;
