import { IPipelineNodeHandle } from '@/components/Flowchart/Flowchart.types';
import { alpha, Box, Chip, IconButton, Tooltip, Typography, useTheme } from '@mui/material';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useEffect } from 'react';
import { Handle, NodeProps, Position, useUpdateNodeInternals } from 'reactflow';
import { GROUP_NODE_HEIGHT, GROUP_NODE_WIDTH, IPipelineGroupNodeData } from '../hooks/usePipelineGraph.defs';

const HANDLE_SIZE = 14;

/** Blue-grey default when the group has no color — readable for dashed border + hatch. */
export const DEFAULT_GROUP_FILL = '#546e7a';

export function resolveGroupColor(color: string | undefined): string {
    if (!color || color === 'inherit') return DEFAULT_GROUP_FILL;
    return color;
}

function renderHandles(handles: IPipelineNodeHandle[]) {
    return handles.map((handle) => {
        const isTarget = handle.type === 'target';
        return (
            <Handle
                key={handle.id}
                id={handle.id}
                type={handle.type}
                position={isTarget ? Position.Left : Position.Right}
                style={{
                    top: handle.top,
                    left: isTarget ? 0 : 'auto',
                    right: isTarget ? 'auto' : 0,
                    transform: isTarget ? 'translate(-50%, -50%)' : 'translate(50%, -50%)',
                    width: HANDLE_SIZE,
                    height: HANDLE_SIZE,
                    minWidth: HANDLE_SIZE,
                    minHeight: HANDLE_SIZE,
                    zIndex: 10,
                    backgroundColor: 'var(--mui-palette-primary-main)',
                    border: '2px solid var(--mui-palette-background-paper)',
                }}
            />
        );
    });
}

function hatchBackground(fillColor: string, fillOpacity: number, stripeOpacity: number, stripeSize: number) {
    const stripe = alpha(fillColor, stripeOpacity);
    return {
        backgroundColor: alpha(fillColor, fillOpacity),
        backgroundImage: `repeating-linear-gradient(
            -45deg,
            transparent,
            transparent ${stripeSize}px,
            ${stripe} ${stripeSize}px,
            ${stripe} ${stripeSize * 2}px
        )`,
    };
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

/**
 * A rule group on the canvas. Collapsed: one super-node standing in for all of the
 * group's automations. Expanded: a container drawn around the group's rule nodes.
 * Inter-group edges always attach to handles on this node, never to nested apps.
 */
function PipelineGroupNode({ id, data }: NodeProps<IPipelineGroupNodeData>) {
    const theme = useTheme();
    const updateNodeInternals = useUpdateNodeInternals();
    const handles = data.handles ?? [];

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals, data.handles]);

    const isInactive = data.activeCount === 0;
    const fillColor = resolveGroupColor(data.color);
    const borderColor = isInactive
        ? !data.color || data.color === 'inherit'
            ? theme.palette.grey[600]
            : theme.palette.grey[500]
        : fillColor;

    const canToggle = !!data.onToggleExpanded && data.ruleCount > 0;
    const headerChips = (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, alignSelf: 'flex-start' }}>
            <Chip
                label={`${data.activeCount}/${data.ruleCount} automation${data.ruleCount === 1 ? '' : 's'} active`}
                size="small"
                variant="outlined"
                color="default"
                sx={headerChipSx}
            />
            <Chip label="Group" size="small" variant="outlined" color="default" sx={headerChipSx} />
        </Box>
    );
    const toggleButton = canToggle ? (
        <Tooltip title={data.expanded ? 'Collapse group' : 'Expand group'}>
            <IconButton
                onClick={(event) => {
                    event.stopPropagation();
                    data.onToggleExpanded?.();
                }}
                sx={{ ml: 'auto', color: 'text.secondary' }}
            >
                {data.expanded ? <Minimize2 size={36} /> : <Maximize2 size={36} />}
            </IconButton>
        </Tooltip>
    ) : null;

    const groupNameSx = {
        fontWeight: 600,
        lineHeight: 1.25,
        maxWidth: '100%',
        display: '-webkit-box',
        WebkitLineClamp: 3,
        WebkitBoxOrient: 'vertical' as const,
        overflow: 'hidden',
        wordBreak: 'break-word' as const,
        color: isInactive ? 'text.disabled' : 'text.primary',
    };

    if (data.expanded) {
        return (
            <Box
                sx={{
                    width: '100%',
                    height: '100%',
                    position: 'relative',
                    overflow: 'visible',
                    boxSizing: 'border-box',
                    border: '4px dashed',
                    borderColor,
                    borderRadius: 8,
                    boxShadow: 'none',
                    opacity: isInactive ? 0.75 : 1,
                    ...hatchBackground(fillColor, isInactive ? 0.08 : 0.12, isInactive ? 0.025 : 0.04, 12),
                }}
            >
                {renderHandles(handles)}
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
                        <Typography sx={{ ...groupNameSx, fontSize: '2.6rem', textAlign: 'left', mt: 0.5 }}>
                            {data.groupName}
                        </Typography>
                    </Box>
                    {toggleButton}
                </Box>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                width: GROUP_NODE_WIDTH,
                height: GROUP_NODE_HEIGHT,
                position: 'relative',
                overflow: 'visible',
                boxSizing: 'border-box',
                border: '4px dashed',
                borderColor,
                borderRadius: 8,
                boxShadow: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1.25,
                px: 3,
                pt: 5,
                opacity: isInactive ? 0.7 : 1,
                ...hatchBackground(fillColor, isInactive ? 0.16 : 0.28, isInactive ? 0.03 : 0.05, 10),
            }}
        >
            {renderHandles(handles)}
            <Box sx={{ position: 'absolute', top: 12, left: 14 }}>{headerChips}</Box>
            <Box sx={{ position: 'absolute', top: 6, right: 8 }}>{toggleButton}</Box>
            <Typography sx={{ ...groupNameSx, fontSize: '2.4rem', textAlign: 'center' }}>{data.groupName}</Typography>
        </Box>
    );
}

export default PipelineGroupNode;
