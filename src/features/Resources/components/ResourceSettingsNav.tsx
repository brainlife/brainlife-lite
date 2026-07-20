import EditFormNavItem from '@/components/EditForm/EditFormNavItem';
import { Divider } from '@mui/material';
import { Server, Users } from 'lucide-react';

export type ResourceSettingsSection = 'details' | 'apps';

const NAV_ICON_SIZE = 20;

function ResourceSettingsNav({
    activeSection,
    onSectionChange,
    numApps,
}: {
    activeSection: ResourceSettingsSection;
    onSectionChange: (section: ResourceSettingsSection) => void;
    numApps: number;
}) {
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
                label={`Apps (${numApps})`}
                icon={<Server size={NAV_ICON_SIZE} />}
                isActive={activeSection === 'apps'}
                onClick={() => onSectionChange('apps')}
            />
        </>
    );
}

export default ResourceSettingsNav;
