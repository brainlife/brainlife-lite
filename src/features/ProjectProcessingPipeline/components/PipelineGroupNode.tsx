import { IPipelineNodeHandle } from '@/components/Flowchart/Flowchart.types';
import { alpha, Box, Chip, IconButton, Tooltip, Typography, useTheme } from '@mui/material';
import { Layers, Maximize2, Minimize2 } from 'lucide-react';
import { useEffect } from 'react';
import { Handle, NodeProps, Position, useUpdateNodeInternals } from 'reactflow';
import { GROUP_NODE_HEIGHT, GROUP_NODE_WIDTH, IPipelineGroupNodeData } from '../pipelineGraphToReactFlow';

const HANDLE_SIZE = 14;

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
                    // Center the handle on the container border (not inset inside the box)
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

    const toggleButton = data.onToggleExpanded ? (
        <Tooltip title={data.expanded ? 'Collapse group' : 'Expand group'}>
            <IconButton
                onClick={(event) => {
                    event.stopPropagation();
                    data.onToggleExpanded?.();
                }}
                sx={{ ml: 'auto' }}
            >
                {data.expanded ? <Minimize2 size={40} /> : <Maximize2 size={40} />}
            </IconButton>
        </Tooltip>
    ) : null;

    const groupIsInactive = data.activeCount === 0;
    const accentColor = groupIsInactive ? theme.palette.grey[500] : theme.palette.primary.main;

    if (data.expanded) {
        return (
            <Box
                sx={{
                    width: '100%',
                    height: '100%',
                    border: '3px dashed',
                    borderColor: groupIsInactive ? 'grey.400' : 'primary.light',
                    borderRadius: 6,
                    backgroundColor: alpha(accentColor, groupIsInactive ? 0.03 : 0.04),
                    position: 'relative',
                    overflow: 'visible',
                    boxSizing: 'border-box',
                    opacity: groupIsInactive ? 0.75 : 1,
                }}
            >
                {renderHandles(handles)}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 3,
                        px: 5,
                        pt: 4,
                        width: '100%',
                        boxSizing: 'border-box',
                    }}
                >
                    <Layers size={48} color={accentColor} />
                    <Typography
                        fontSize="2.6rem"
                        fontWeight={600}
                        color={groupIsInactive ? 'text.secondary' : 'primary.main'}
                    >
                        {data.groupName}
                    </Typography>
                    <Chip
                        label={`${data.ruleCount} automation${data.ruleCount === 1 ? '' : 's'} · ${data.activeCount} on`}
                        sx={{ fontSize: '1.4rem', height: 44, px: 1 }}
                        color={groupIsInactive ? 'default' : 'primary'}
                        variant="outlined"
                    />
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
                border: groupIsInactive ? '3px dashed' : '3px solid',
                borderColor: groupIsInactive ? 'grey.400' : 'primary.main',
                borderRadius: 6,
                backgroundColor: 'background.paper',
                boxShadow: groupIsInactive ? 1 : 3,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                px: 3,
                boxSizing: 'border-box',
                opacity: groupIsInactive ? 0.7 : 1,
            }}
        >
            {renderHandles(handles)}
            <Box sx={{ position: 'absolute', top: 12, right: 12 }}>{toggleButton}</Box>
            <Layers size={56} color={accentColor} />
            <Typography
                fontSize="2.4rem"
                fontWeight={600}
                textAlign="center"
                lineHeight={1.2}
                noWrap
                maxWidth="100%"
                color={groupIsInactive ? 'text.secondary' : 'inherit'}
            >
                {data.groupName}
            </Typography>
            <Chip
                label={`${data.ruleCount} automation${data.ruleCount === 1 ? '' : 's'} · ${data.activeCount} on`}
                sx={{ fontSize: '1.4rem', height: 44, px: 1 }}
                color={data.activeCount > 0 ? 'primary' : 'default'}
            />
        </Box>
    );
}

export default PipelineGroupNode;
