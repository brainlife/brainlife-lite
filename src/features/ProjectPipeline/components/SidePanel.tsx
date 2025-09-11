import { SidePanelProvider } from '@/features/ProjectProcesses/Contexts/SidePanelContext';
import { TSelectionType } from '../ProjectProcesses';
import { ITask } from '@/models/Instance.model';
import { Table } from '@tanstack/react-table';

function SidePanel() {
    return <SidePanelProvider>hello</SidePanelProvider>;
}

export default SidePanel;
