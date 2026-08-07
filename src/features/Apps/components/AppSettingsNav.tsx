import EditFormNavItem from '@/components/EditForm/EditFormNavItem';
import { Box, Collapse, Divider, Typography } from '@mui/material';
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
            <EditFormNavItem
                label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography variant="body1" sx={{ fontSize: '0.8rem', lineHeight: 1.4 }}>
                            App
                        </Typography>
                        <Box sx={{ marginLeft: 'auto' }}>
                            {appGroupExpanded ? (
                                <ChevronDown size={NAV_ICON_SIZE} />
                            ) : (
                                <ChevronRight size={NAV_ICON_SIZE} />
                            )}
                        </Box>
                    </Box>
                }
                icon={<GitBranch size={NAV_ICON_SIZE} />}
                isActive={activeSection === 'inputs' || activeSection === 'outputs'}
                onClick={() => setAppGroupExpanded((expanded) => !expanded)}
            />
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
