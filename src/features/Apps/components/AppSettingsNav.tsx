import EditFormNavItem, { editFormNavItemSx } from '@/components/EditForm/EditFormNavItem';
import { Box, Collapse, Divider, ListItemButton, Typography } from '@mui/material';
import { ArrowDownToLine, ArrowUpFromLine, ChevronDown, ChevronRight, GitBranch, Settings2, Users } from 'lucide-react';
import { useEffect, useState } from 'react';

export type AppSettingsNavSection = 'details' | 'configurations' | 'inputs' | 'outputs';

const APP_CHILD_SECTIONS: AppSettingsNavSection[] = ['inputs', 'outputs'];
const NAV_ICON_SIZE = 20;

function AppSettingsNav({
    activeSection,
    onSectionChange,
    numInputs,
    numOutputs,
    numConfigurations,
}: {
    activeSection: AppSettingsNavSection;
    onSectionChange: (section: AppSettingsNavSection) => void;
    numInputs: number;
    numOutputs: number;
    numConfigurations: number;
}) {
    const [appGroupExpanded, setAppGroupExpanded] = useState(APP_CHILD_SECTIONS.includes(activeSection));

    useEffect(() => {
        if (APP_CHILD_SECTIONS.includes(activeSection)) {
            setAppGroupExpanded(true);
        }
    }, [activeSection]);

    return (
        <>
            <EditFormNavItem
                label="Details"
                icon={<Users size={NAV_ICON_SIZE} />}
                isActive={activeSection === 'details'}
                onClick={() => onSectionChange('details')}
            />
            <Divider />
            <EditFormNavItem
                label={`Configurations (${numConfigurations})`}
                icon={<Settings2 size={NAV_ICON_SIZE} />}
                isActive={activeSection === 'configurations'}
                onClick={() => onSectionChange('configurations')}
            />
            <Divider />
            <ListItemButton
                onClick={() => setAppGroupExpanded((expanded) => !expanded)}
                sx={{
                    ...editFormNavItemSx,
                    color: 'text.secondary',
                    fontWeight: 400,
                    bgcolor: 'transparent',
                    '&:hover': { bgcolor: 'action.hover' },
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                    {appGroupExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                        <GitBranch size={NAV_ICON_SIZE} />
                    </Box>
                    <Typography variant="body1" sx={{ fontSize: '1.125rem', lineHeight: 1.4 }}>
                        App
                    </Typography>
                </Box>
            </ListItemButton>
            <Collapse in={appGroupExpanded} timeout="auto" unmountOnExit>
                <EditFormNavItem
                    label={`Inputs (${numInputs})`}
                    icon={<ArrowDownToLine size={18} />}
                    isActive={activeSection === 'inputs'}
                    onClick={() => onSectionChange('inputs')}
                    indent
                />
                <EditFormNavItem
                    label={`Outputs (${numOutputs})`}
                    icon={<ArrowUpFromLine size={18} />}
                    isActive={activeSection === 'outputs'}
                    onClick={() => onSectionChange('outputs')}
                    indent
                />
            </Collapse>
        </>
    );
}

export default AppSettingsNav;
