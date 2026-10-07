import EditFormNavItem from '@/components/EditForm/EditFormNavItem';
import { Divider } from '@mui/material';
import { Download, Eye, FileText, FolderTree, Users } from 'lucide-react';

export type DatatypeSettingsSection = 'details' | 'access' | 'development' | 'visualizers' | 'export';

const NAV_ICON_SIZE = 20;

function DatatypeSettingsNav({
    activeSection,
    onSectionChange,
}: {
    activeSection: DatatypeSettingsSection;
    onSectionChange: (section: DatatypeSettingsSection) => void;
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
                icon={<Users size={NAV_ICON_SIZE} />}
                isActive={activeSection === 'access'}
                onClick={() => onSectionChange('access')}
            />
            <Divider />
            <EditFormNavItem
                label="Development"
                icon={<FolderTree size={NAV_ICON_SIZE} />}
                isActive={activeSection === 'development'}
                onClick={() => onSectionChange('development')}
            />
            <Divider />
            <EditFormNavItem
                label="Visualizers"
                icon={<Eye size={NAV_ICON_SIZE} />}
                isActive={activeSection === 'visualizers'}
                onClick={() => onSectionChange('visualizers')}
            />
            <Divider />
            <EditFormNavItem
                label="Export"
                icon={<Download size={NAV_ICON_SIZE} />}
                isActive={activeSection === 'export'}
                onClick={() => onSectionChange('export')}
            />
        </>
    );
}

export default DatatypeSettingsNav;
