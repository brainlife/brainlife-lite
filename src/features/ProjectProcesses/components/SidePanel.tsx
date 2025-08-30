import { SidePanelProvider } from '@/features/ProjectProcesses/Contexts/SidePanelContext';
import SidePanelContents from './SidePanelContents';
import { TSelectionType } from '../ProjectProcesses';
import { ITask } from '@/models/Instance.model';
import { Table } from '@tanstack/react-table';

function SidePanel({
    selectedItem,
    onCloseSidePanel,
    table,
}: {
    selectedItem: TSelectionType;
    onCloseSidePanel: () => void;
    table: Table<ITask>;
}) {
    return (
        <SidePanelProvider>
            <SidePanelContents table={table} selectedItem={selectedItem} onCloseSidePanel={onCloseSidePanel} />
        </SidePanelProvider>
    );
}

export default SidePanel;
