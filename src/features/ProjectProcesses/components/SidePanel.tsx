import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { SidePanelProvider } from '@/features/ProjectProcesses/Contexts/SidePanelContext';
import SidePanelContents from './SidePanelContents';

function SidePanel({
    selectedTask,
    onCloseSidePanel,
}: {
    selectedTask: IFlowchartTask | undefined;
    onCloseSidePanel: () => void;
}) {
    return (
        <SidePanelProvider>
            <SidePanelContents selectedTask={selectedTask} onCloseSidePanel={onCloseSidePanel} />
        </SidePanelProvider>
    );
}

export default SidePanel;
