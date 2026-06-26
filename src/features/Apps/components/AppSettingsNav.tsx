import { Box, Collapse, Divider, List, ListItemButton, Typography } from '@mui/material';
import { ArrowDownToLine, ArrowUpFromLine, ChevronDown, ChevronRight, GitBranch, Settings2, Users } from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';

export type AppSettingsSection = 'details' | 'configurations' | 'inputs' | 'outputs';

const APP_CHILD_SECTIONS: AppSettingsSection[] = ['inputs', 'outputs'];
const NAV_ICON_SIZE = 20;

const navItemSx = {
    py: 2.5,
    px: 2,
    borderRadius: 1,
    '&.Mui-selected': {
        bgcolor: 'action.selected',
        color: 'primary.main',
        fontWeight: 700,
        '&:hover': { bgcolor: 'action.selected' },
    },
};

function NavItem({
    label,
    icon,
    isActive,
    onClick,
    indent = false,
}: {
    label: string;
    icon?: ReactNode;
    isActive: boolean;
    onClick: () => void;
    indent?: boolean;
}) {
    return (
        <ListItemButton
            selected={isActive}
            onClick={onClick}
            sx={{
                ...navItemSx,
                ...(indent && { px: 4 }),
                color: isActive ? 'primary.main' : 'text.secondary',
                fontWeight: isActive ? 700 : 400,
                bgcolor: isActive ? 'action.selected' : 'transparent',
                '&:hover': {
                    bgcolor: isActive ? 'action.selected' : 'action.hover',
                },
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                {icon && (
                    <Box
                        component="span"
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            flexShrink: 0,
                            color: 'inherit',
                            opacity: isActive ? 1 : 0.85,
                        }}
                    >
                        {icon}
                    </Box>
                )}
                <Typography
                    variant="body1"
                    sx={{
                        fontSize: indent ? '1rem' : '1.125rem',
                        lineHeight: 1.4,
                        fontWeight: 'inherit',
                    }}
                >
                    {label}
                </Typography>
            </Box>
        </ListItemButton>
    );
}

function AppSettingsNav({
    activeSection,
    onSectionChange,
    numInputs,
    numOutputs,
    numConfigurations,
}: {
    activeSection: AppSettingsSection;
    onSectionChange: (section: AppSettingsSection) => void;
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
        <Box
            sx={{
                width: { xs: '100%', md: 220 },
                minWidth: { md: 220 },
                flexShrink: 0,
                position: { md: 'sticky' },
                top: { md: 16 },
            }}
        >
            <List disablePadding>
                <NavItem
                    label="Details"
                    icon={<Users size={NAV_ICON_SIZE} />}
                    isActive={activeSection === 'details'}
                    onClick={() => onSectionChange('details')}
                />
                <Divider />
                <NavItem
                    label={`Configurations (${numConfigurations})`}
                    icon={<Settings2 size={NAV_ICON_SIZE} />}
                    isActive={activeSection === 'configurations'}
                    onClick={() => onSectionChange('configurations')}
                />
                <Divider />
                <ListItemButton
                    onClick={() => setAppGroupExpanded((expanded) => !expanded)}
                    sx={{
                        ...navItemSx,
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
                    <NavItem
                        label={`Inputs (${numInputs})`}
                        icon={<ArrowDownToLine size={18} />}
                        isActive={activeSection === 'inputs'}
                        onClick={() => onSectionChange('inputs')}
                        indent
                    />
                    <NavItem
                        label={`Outputs (${numOutputs})`}
                        icon={<ArrowUpFromLine size={18} />}
                        isActive={activeSection === 'outputs'}
                        onClick={() => onSectionChange('outputs')}
                        indent
                    />
                </Collapse>
            </List>
        </Box>
    );
}

export default AppSettingsNav;
