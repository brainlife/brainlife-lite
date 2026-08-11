import AvatarBrainlife from '@/components/AvatarBrainlife';
import FlowchartPipelineAppNodeActions from '@/components/Flowchart/FlowchartPipelineAppNodeActions';
import FlowchartPipelineAppNodeIO from '@/components/Flowchart/FlowchartPipelineAppNodeIO';
import { APP_NODE_HEIGHT, APP_NODE_WIDTH } from '@/features/ProjectProcessingPipeline/hooks/usePipelineGraph.defs';
import type { IPipelineAppNodeData, IPipelineNodeHandle } from '@/features/ProjectProcessingPipeline/pipeline.types';
import { appQueries } from '@/hooks/appQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import { IRuleWithPopulatedAppAndInputOutputDatatypes } from '@/models/Pipeline.model';
import { Box, Chip, Icon, Skeleton, Stack, SxProps, Theme, Typography } from '@mui/material';
import { useQueries, useQuery } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import { useEffect } from 'react';
import { Handle, NodeProps, Position, useUpdateNodeInternals } from 'reactflow';

const HANDLE_SIZE = 15;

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
        bgcolor: 'grey.50',
    },
};

const inactiveStyling: SxProps<Theme> = {
    ...cardBaseSx,
    bgcolor: 'grey.50',
    border: '3px dashed',
    borderColor: 'grey.400',
    opacity: 0.45,
    filter: 'grayscale(0.35)',
    '&:hover': {
        borderColor: 'text.primary',
        opacity: 0.65,
    },
};

function PipelineFlowchartAppNode(props: NodeProps<IPipelineAppNodeData>) {
    const { id, data } = props;
    const { data: app, isLoading, isError } = useQuery(appQueries.detail(data.appId));
    const updateNodeInternals = useUpdateNodeInternals();
    // A node can represent several rules (same app deduplicated within a rule group)
    const ruleIds = data.ruleIds;
    const ruleResults = useQueries({ queries: ruleIds.map((ruleId) => ruleQueries.detail(ruleId)) });
    const rules = ruleResults
        .map((result) => result.data)
        .filter((loadedRule): loadedRule is IRuleWithPopulatedAppAndInputOutputDatatypes => !!loadedRule);
    const rule = ruleResults[0]?.data ?? undefined;
    const ruleIsLoading = ruleResults.some((result) => result.isLoading);
    // Prefer live rule queries once loaded; fall back to graph-baked active flag
    const numActiveRules = rules.length > 0 ? rules.filter((loadedRule) => loadedRule.active).length : 0;
    const anyRuleActive = numActiveRules > 0;

    const handles = data.handles ?? [];

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals, app, data.handles, anyRuleActive]);

    const renderHandles = (nodeHandles: IPipelineNodeHandle[]) =>
        nodeHandles.map((handle) => {
            const isTarget = handle.type === 'target';
            const HALF_HANDLE_SIZE = HANDLE_SIZE / 2;
            return (
                <Box
                    key={handle.id}
                    sx={{
                        position: 'absolute',
                        top: handle.top - (HALF_HANDLE_SIZE + 3),
                        transform: isTarget ? 'translateX(-50%)' : 'translateX(50%)',
                        left: isTarget ? 2.5 : 'auto',
                        right: isTarget ? 'auto' : 2.5,
                        width: HANDLE_SIZE,
                        height: HANDLE_SIZE,
                        zIndex: 999,
                    }}
                >
                    <Handle
                        id={handle.id}
                        type={handle.type}
                        position={isTarget ? Position.Left : Position.Right}
                        style={{
                            width: '100%',
                            height: '100%',
                            background: 'white',
                            border: '3px solid',
                            borderColor: anyRuleActive ? '#1a1a1a' : 'lightgray',
                            boxSizing: 'border-box',
                        }}
                    />
                </Box>
            );
        });

    if (isError) {
        return (
            <Box sx={containerSx}>
                {renderHandles(handles)}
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

    if (isLoading || !rule || ruleIsLoading) {
        return (
            <Box sx={containerSx}>
                {renderHandles(handles)}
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
                {renderHandles(handles)}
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

                    <FlowchartPipelineAppNodeIO inputs={app?.inputs ?? []} outputs={app?.outputs ?? []} />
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

            <FlowchartPipelineAppNodeActions ruleIds={ruleIds} groupId={data.groupId} appName={app?.name} />
        </Box>
    );
}

export default PipelineFlowchartAppNode;
