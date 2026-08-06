import AvatarBrainlife from '@/components/AvatarBrainlife';
import { IPipelineAppNodeData, IPipelineNodeHandle } from '@/components/Flowchart/Flowchart.types';
import FlowchartPipelineAppNodeActions from '@/components/Flowchart/FlowchartPipelineAppNodeActions';
import FlowchartPipelineAppNodeIO from '@/components/Flowchart/FlowchartPipelineAppNodeIO';
import EditRuleModal from '@/features/ProjectProcessingPipeline/components/EditRuleModal';
import { APP_NODE_HEIGHT, APP_NODE_WIDTH } from '@/features/ProjectProcessingPipeline/hooks/usePipelineGraph.defs';
import { appQueries } from '@/hooks/appQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import { IRule } from '@/models/Pipeline.model';
import { Box, Chip, Icon, Skeleton, Stack, SxProps, Theme, Typography } from '@mui/material';
import { useQueries, useQuery } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Handle, NodeProps, Position, useUpdateNodeInternals } from 'reactflow';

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
    width: 1,
    height: 1,
    borderRadius: 3,
    cursor: 'pointer',
    overflow: 'hidden',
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
        borderColor: 'primary.main',
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.14)',
    },
};

const inactiveStyling: SxProps<Theme> = {
    ...cardBaseSx,
    bgcolor: 'grey.50',
    border: '1px dashed',
    borderColor: 'grey.400',
    opacity: 0.45,
    filter: 'grayscale(0.35)',
    '&:hover': {
        borderColor: 'text.primary',
        opacity: 0.65,
    },
};

function PipelineFlowchartAppNode(props: NodeProps<IPipelineAppNodeData>) {
    const { id, data, selected } = props;
    const { data: app, isLoading, isError } = useQuery(appQueries.detail(data.appId));
    const updateNodeInternals = useUpdateNodeInternals();
    // A node can represent several rules (same app deduplicated within a rule group)
    const ruleIds = useMemo(() => (data.ruleIds?.length ? data.ruleIds : [data.ruleId]), [data.ruleIds, data.ruleId]);
    const ruleResults = useQueries({ queries: ruleIds.map((ruleId) => ruleQueries.detail(ruleId)) });
    const rules = ruleResults.map((result) => result.data).filter((loadedRule): loadedRule is IRule => !!loadedRule);
    const rule = ruleResults[0]?.data ?? undefined;
    const ruleIsLoading = ruleResults.some((result) => result.isLoading);
    // Prefer live rule queries once loaded; fall back to graph-baked active flag
    const anyRuleActive = rules.length > 0 ? rules.some((loadedRule) => loadedRule.active) : !!data.active;
    const [editRuleModalOpen, setEditRuleModalOpen] = useState(false);

    const handles = data.handles ?? [];

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals, app, data.handles, anyRuleActive]);

    const renderHandles = (nodeHandles: IPipelineNodeHandle[]) =>
        nodeHandles.map((handle) => {
            const isTarget = handle.type === 'target';
            const handleSize = anyRuleActive ? 11 : 8;
            // Card uses border-box; center handles on the border stroke (not the outer box edge).
            // Also fully override RF defaults (left/right: -4px, translateY-only).
            const cardBorderWidth = anyRuleActive ? 3 : 1;
            const edgeInset = cardBorderWidth / 2;
            return (
                <Handle
                    key={handle.id}
                    id={handle.id}
                    type={handle.type}
                    position={isTarget ? Position.Left : Position.Right}
                    style={{
                        top: handle.top,
                        left: isTarget ? edgeInset : 'auto',
                        right: isTarget ? 'auto' : edgeInset,
                        transform: isTarget ? 'translate(-50%, -50%)' : 'translate(50%, -50%)',
                        zIndex: 999,
                        width: handleSize,
                        height: handleSize,
                        minWidth: handleSize,
                        minHeight: handleSize,
                        background: '#fff',
                        border: `${anyRuleActive ? 3 : 2}px solid ${anyRuleActive ? '#1a1a1a' : '#bdbdbd'}`,
                        boxSizing: 'border-box',
                    }}
                />
            );
        });

    if (isError) {
        return (
            <Box sx={containerSx}>
                {renderHandles(handles)}
                <Stack
                    className="pipeline-app-node-container"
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
            {renderHandles(handles)}
            <EditRuleModal rule={rule} isOpen={editRuleModalOpen} onClose={() => setEditRuleModalOpen(false)} />
            <Stack className="pipeline-app-node-container" sx={anyRuleActive ? activeStyling : inactiveStyling}>
                <Stack
                    flex={1}
                    alignItems="center"
                    justifyContent="center"
                    spacing={1.25}
                    px={1}
                    py={1.5}
                    minHeight={0}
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
                        {anyRuleActive ? 'Active' : 'Inactive'}
                    </Typography>
                </Stack>
            </Stack>

            <FlowchartPipelineAppNodeActions
                selected={selected}
                nodeId={id}
                ruleId={data.ruleId}
                appName={app?.name}
                onEdit={() => setEditRuleModalOpen(true)}
            />
        </Box>
    );
}

export default PipelineFlowchartAppNode;
