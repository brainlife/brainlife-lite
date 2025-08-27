import { SidePanelProvider } from '@/features/ProjectProcesses/Contexts/SidePanelContext';
import SidePanelContents from './SidePanelContents';
import { ITask } from '@/models/Instance.model';

function SidePanel({
    selectedTask,
    onCloseSidePanel,
}: {
    selectedTask: ITask | undefined;
    onCloseSidePanel: () => void;
}) {
    return (
        <SidePanelProvider>
            <SidePanelContents selectedTask={selectedTask} onCloseSidePanel={onCloseSidePanel} />
        </SidePanelProvider>
    );
}

export default SidePanel;
