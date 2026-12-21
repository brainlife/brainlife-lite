import {
    Box,
    Button,
    Checkbox,
    FormControl,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Select,
    Tooltip,
    Typography,
} from '@mui/material';
import { Settings2 } from 'lucide-react';
import { useState } from 'react';
import { IGraphViewSettings } from '@/features/ProjectProcessingPipeline/Graph/usePipelineViewSettings';

type PipelineGroupBy = 'ruleGroup' | 'subjectMatch' | 'sessionMatch' | 'subjectAndSessionMatch';

const GROUP_BY_OPTIONS: { value: PipelineGroupBy; label: string }[] = [
    { value: 'ruleGroup', label: 'Rule Group' },
    { value: 'subjectMatch', label: 'Subject Match' },
    { value: 'sessionMatch', label: 'Session Match' },
    { value: 'subjectAndSessionMatch', label: 'Subject and Session Match' },
];

function PipelineViewSettings({
    graphViewSettings,
    onGraphViewSettingsChange,
}: {
    graphViewSettings: IGraphViewSettings;
    onGraphViewSettingsChange: (graphViewSettings: IGraphViewSettings) => void;
}) {
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [groupBy, setGroupBy] = useState<PipelineGroupBy>('ruleGroup');

    const open = Boolean(anchorEl);

    return (
        <>
            <Button
                size="small"
                color="secondary"
                startIcon={<Settings2 size={16} />}
                onClick={(event) => setAnchorEl(event.currentTarget)}
            >
                View Settings
            </Button>
            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={() => setAnchorEl(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                    paper: { sx: { width: 280, mt: 0.5 } },
                    list: { dense: true, sx: { py: 1 } },
                }}
            >
                <MenuItem
                    onClick={() =>
                        onGraphViewSettingsChange({
                            ...graphViewSettings,
                            showInactiveAutomations: !graphViewSettings.showInactiveAutomations,
                        })
                    }
                >
                    <ListItemIcon sx={{ minWidth: 36 }}>
                        <Checkbox
                            edge="start"
                            size="small"
                            checked={graphViewSettings.showInactiveAutomations}
                            tabIndex={-1}
                            disableRipple
                        />
                    </ListItemIcon>
                    <ListItemText primary="Show Inactive Automations" primaryTypographyProps={{ variant: 'body2' }} />
                </MenuItem>

                <Box sx={{ px: 2, pt: 1.5, pb: 0.5 }}>
                    {/* TODO: Implement group by */}
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        Group by
                    </Typography>
                    <Tooltip title="Not yet implemented: please come back later">
                        <FormControl size="small" fullWidth>
                            <Select
                                value={groupBy}
                                disabled
                                onChange={(event) => setGroupBy(event.target.value as PipelineGroupBy)}
                                // Keep the settings menu open while choosing an option
                                MenuProps={{ disablePortal: true }}
                                onClick={(event) => event.stopPropagation()}
                            >
                                {GROUP_BY_OPTIONS.map((option) => (
                                    <MenuItem key={option.value} value={option.value}>
                                        {option.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Tooltip>
                </Box>
            </Menu>
        </>
    );
}

export default PipelineViewSettings;
