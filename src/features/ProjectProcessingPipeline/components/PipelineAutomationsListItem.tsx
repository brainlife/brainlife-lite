import AvatarBrainlife from '@/ui/AvatarBrainlife';
import { RuleWithApp } from '@/domains/rule/ruleQueries';
import { IProjectPipeline } from '@/domains/rule/Pipeline.model';
import {
    Box,
    Chip,
    IconButton,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Tooltip,
    Typography,
} from '@mui/material';
import { EllipsisVertical, EyeOff, Search } from 'lucide-react';
import type { PipelineGraphNode } from '../pipeline.types';
import usePipelineAutomationActions from '../hooks/usePipelineAutomationActions';
import PipelineAutomationsListItemMenus from './PipelineAutomationsListItemMenus';
import { IGraphViewSettings } from '../hooks/usePipelineViewSettings';

export type PipelineGroupOption = {
    /** Index of the group in `project.pipelines.items` */
    itemIndex: number;
    id: string | undefined;
    name: string;
};

function PipelineAutomationsListItem({
    node,
    selected,
    rule,
    pipeline,
    pipelineGroupOptions,
    groupPipelineItemIndex,
    graphViewSettings,
    onFocus,
    onOpen,
}: {
    node: PipelineGraphNode;
    selected: boolean;
    rule: RuleWithApp | undefined;
    pipeline: IProjectPipeline | undefined;
    pipelineGroupOptions: PipelineGroupOption[];
    /** Set when this rule belongs to a real pipeline group; omit for free (not grouped) rules */
    groupPipelineItemIndex?: number;
    /** When false, inactive automations are hidden on the canvas */
    graphViewSettings: IGraphViewSettings;
    /** Centers the canvas on this rule without opening the summary modal */
    onFocus: () => void;
    /** Opens the modal for this rule (`?pipeline_ruleId=` + `pipeline_view`) */
    onOpen: () => void;
}) {
    const appName = rule?.app?.name;
    const isNotGrouped = groupPipelineItemIndex == null;
    const automationActions = usePipelineAutomationActions({
        ruleId: node.ruleId,
        pipeline,
        groupPipelineItemIndex,
        onOpen,
    });

    const isHiddenOnCanvas = !graphViewSettings.showInactiveAutomations && !node.active;

    return (
        <ListItem disablePadding>
            <ListItemButton
                selected={selected}
                onClick={onOpen}
                sx={{
                    py: 1.5,
                    px: 2,
                    alignItems: 'flex-start',
                    gap: 1,
                }}
            >
                <ListItemIcon>
                    <AvatarBrainlife {...rule?.app} avatarProps={{ variant: 'rounded' }} />
                </ListItemIcon>
                <ListItemText
                    sx={{ my: 0, mr: 0.5 }}
                    slotProps={{ primary: { variant: 'data' }, secondary: { component: 'div' } }}
                    primary={appName}
                    secondary={
                        <>
                            <Typography variant="body2" color="text.secondary" component="div">
                                {rule?.name ?? ''}
                            </Typography>
                            {isNotGrouped && (
                                <Chip
                                    label="Not grouped"
                                    size="small"
                                    variant="filled"
                                    sx={{
                                        mt: 0.5,
                                        mr: 1,
                                        height: 20,
                                        '& .MuiChip-label': { px: 0.75, typography: 'caption' },
                                    }}
                                />
                            )}
                            <Chip
                                label={rule?.active ? 'Active' : 'Inactive'}
                                size="small"
                                variant={rule?.active ? 'filled' : 'outlined'}
                                color={rule?.active ? 'success' : 'default'}
                                sx={{
                                    mt: 0.5,
                                    height: 20,
                                    '& .MuiChip-label': { px: 0.75, typography: 'caption' },
                                }}
                            />
                        </>
                    }
                />

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {isHiddenOnCanvas && (
                        <Tooltip title="Currently Hidden">
                            {/* Just using IconButton component for styling consistency. This is not actually a button and clicking it serves no purpose. */}
                            <IconButton size="small" sx={{ flexShrink: 0 }} disabled>
                                <EyeOff size={16} />
                            </IconButton>
                        </Tooltip>
                    )}

                    <Tooltip title="Focus on canvas">
                        <IconButton
                            size="small"
                            aria-label="Focus on canvas"
                            onClick={(event) => {
                                event.stopPropagation();
                                onFocus();
                            }}
                            sx={{ flexShrink: 0 }}
                        >
                            <Search size={14} />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Automation settings">
                        <IconButton
                            size="small"
                            aria-label="Automation settings"
                            onClick={(event) => {
                                event.stopPropagation();
                                automationActions.handleMenuOpen(event.currentTarget);
                            }}
                            sx={{ flexShrink: 0 }}
                        >
                            <EllipsisVertical size={14} />
                        </IconButton>
                    </Tooltip>
                </Box>
            </ListItemButton>

            <PipelineAutomationsListItemMenus
                automationActions={automationActions}
                pipelineGroupOptions={pipelineGroupOptions}
                managed={!!rule?.managed}
            />
        </ListItem>
    );
}

export default PipelineAutomationsListItem;
