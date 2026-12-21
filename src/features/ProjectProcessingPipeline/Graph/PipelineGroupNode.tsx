import { alpha, Box, Chip, IconButton, Tooltip, Typography, useTheme } from '@mui/material';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useEffect } from 'react';
import { Handle, NodeProps, Position, useUpdateNodeInternals } from 'reactflow';
import { GROUP_NODE_HEIGHT, GROUP_NODE_WIDTH } from './pipelineGraph.defs';
import type { IPipelineGroupNodeData, IPipelineNodeHandle } from '@/domains/pipeline/PipelineGraph.model';

const HANDLE_SIZE = 15;

/** Blue-grey default when the group has no color — readable for dashed border + fill. */
export const DEFAULT_GROUP_FILL = '#546e7a';

export function resolveGroupColor(color: string | undefined): string {
    if (!color || color === 'inherit') return DEFAULT_GROUP_FILL;
    return color;
}

function renderHandles(handles: IPipelineNodeHandle[]) {
    return handles.map((handle) => {
        const isTarget = handle.type === 'target';
        const HALF_HANDLE_SIZE = HANDLE_SIZE / 2;
        return (
            <Box
                key={handle.id}
                sx={{
                    position: 'absolute',
                    top: handle.top - (HALF_HANDLE_SIZE + 4),
                    transform: isTarget ? 'translateX(-50%)' : 'translateX(50%)',
                    left: isTarget ? 2 : 'auto',
                    right: isTarget ? 'auto' : 2,
                    width: HANDLE_SIZE,
                    height: HANDLE_SIZE,
                    zIndex: 10,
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
                        borderColor: 'black',
                        boxSizing: 'border-box',
                    }}
                />
            </Box>
        );
    });
}

const headerChipSx = {
    height: 28,
    fontSize: '1.15rem',
    fontWeight: 500,
    color: 'text.secondary',
    borderColor: 'divider',
    bgcolor: alpha('#fff', 0.55),
    '& .MuiChip-label': { px: 1.25 },
};

const groupNameBaseSx = {
    fontWeight: 600,
    lineHeight: 1.25,
    maxWidth: '100%',
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical' as const,
    overflow: 'hidden',
    wordBreak: 'break-word' as const,
};

/**
 * A rule group on the canvas. Collapsed: one super-node standing in for all of the
 * group's automations. Expanded: a container drawn around the group's rule nodes.
 * Inter-group edges always attach to handles on this node, never to nested apps.
 */
function PipelineGroupNode({ id, data }: NodeProps<IPipelineGroupNodeData>) {
    const theme = useTheme();
    const updateNodeInternals = useUpdateNodeInternals();
    const { expanded, groupName, activeCount, ruleCount, color, onToggleExpanded, handles } = data;

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals, expanded]);

    const isInactive = activeCount === 0;
    const hasCustomColor = Boolean(color && color !== 'inherit');
    const fillColor = resolveGroupColor(color);
    const borderColor = isInactive ? theme.palette.grey[hasCustomColor ? 500 : 600] : fillColor;

    const expandedFillOpacity = isInactive ? 0.08 : 0.12;
    const collapsedFillOpacity = isInactive ? 0.16 : 0.28;

    const headerChips = (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, alignSelf: 'flex-start' }}>
            <Chip
                label={`${activeCount}/${ruleCount} automation${ruleCount === 1 ? '' : 's'} active`}
                size="small"
                variant="outlined"
                color="default"
                sx={headerChipSx}
            />
            <Chip label="Group" size="small" variant="outlined" color="default" sx={headerChipSx} />
        </Box>
    );

    const toggleButton =
        onToggleExpanded && ruleCount > 0 ? (
            <Tooltip title={expanded ? 'Collapse group' : 'Expand group'}>
                <IconButton
                    onClick={(event) => {
                        event.stopPropagation();
                        onToggleExpanded();
                    }}
                    sx={{ ml: 'auto', color: 'text.secondary' }}
                >
                    {expanded ? <Minimize2 size={36} /> : <Maximize2 size={36} />}
                </IconButton>
            </Tooltip>
        ) : null;

    const nameSx = {
        ...groupNameBaseSx,
        color: isInactive ? 'text.disabled' : 'text.primary',
    };

    return (
        <Box
            sx={{
                position: 'relative',
                overflow: 'visible',
                boxSizing: 'border-box',
                border: '4px dashed',
                borderColor,
                borderRadius: 8,
                boxShadow: 'none',
                bgcolor: alpha(fillColor, expanded ? expandedFillOpacity : collapsedFillOpacity),
                ...(expanded
                    ? {
                          width: '100%',
                          height: '100%',
                          opacity: isInactive ? 0.75 : 1,
                      }
                    : {
                          width: GROUP_NODE_WIDTH,
                          height: GROUP_NODE_HEIGHT,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 1.25,
                          px: 3,
                          pt: 5,
                          opacity: isInactive ? 0.7 : 1,
                      }),
            }}
        >
            {renderHandles(handles ?? [])}

            {expanded ? (
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 2,
                        px: 5,
                        pt: 3,
                        width: '100%',
                        boxSizing: 'border-box',
                    }}
                >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        {headerChips}
                        <Typography sx={{ ...nameSx, fontSize: '2.6rem', textAlign: 'left', mt: 0.5 }}>
                            {groupName}
                        </Typography>
                    </Box>
                    {toggleButton}
                </Box>
            ) : (
                <>
                    <Box sx={{ position: 'absolute', top: 12, left: 14 }}>{headerChips}</Box>
                    <Box sx={{ position: 'absolute', top: 6, right: 8 }}>{toggleButton}</Box>
                    <Typography sx={{ ...nameSx, fontSize: '2.4rem', textAlign: 'center' }}>{groupName}</Typography>
                </>
            )}
        </Box>
    );
}

export default PipelineGroupNode;
