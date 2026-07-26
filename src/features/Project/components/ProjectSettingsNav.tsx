import EditFormNavItem from '@/components/EditForm/EditFormNavItem';
import { Divider } from '@mui/material';
import { FileCheck, FileText, Server, Shield, UsersRound } from 'lucide-react';

export type ProjectSettingsSection = 'details' | 'access' | 'agreements' | 'participants' | 'resources';

const NAV_ICON_SIZE = 20;

function ProjectSettingsNav({
    activeSection,
    onSectionChange,
    numAgreements = 0,
}: {
    activeSection: ProjectSettingsSection;
    onSectionChange: (section: ProjectSettingsSection) => void;
    numAgreements?: number;
}) {
    return (
        <>
            <EditFormNavItem
                label="Details"
                icon={<FileText size={NAV_ICON_SIZE} />}
                isActive={activeSection === 'details'}
                onClick={() => onSectionChange('details')}
            />
            <Divider />
            <EditFormNavItem
                label="Access"
                icon={<Shield size={NAV_ICON_SIZE} />}
                isActive={activeSection === 'access'}
                onClick={() => onSectionChange('access')}
            />
            <Divider />
            <EditFormNavItem
                label={`Data Use Agreements (${numAgreements})`}
                icon={<FileCheck size={NAV_ICON_SIZE} />}
                isActive={activeSection === 'agreements'}
                onClick={() => onSectionChange('agreements')}
            />
            <Divider />
            <EditFormNavItem
                label="Participants Info"
                icon={<UsersRound size={NAV_ICON_SIZE} />}
                isActive={activeSection === 'participants'}
                onClick={() => onSectionChange('participants')}
            />
            <Divider />
            <EditFormNavItem
                label="Resources"
                icon={<Server size={NAV_ICON_SIZE} />}
                isActive={activeSection === 'resources'}
                onClick={() => onSectionChange('resources')}
            />
        </>
    );
}

export default ProjectSettingsNav;
