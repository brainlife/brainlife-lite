import usePlaygroundSidePanelState, {
    TPlaygroundDatasetSelectionType,
    TPlaygroundTaskSelectionType,
} from '../hooks/usePlaygroundSidePanelState';
import SidePanelContentsDataset from './SidePanelContentsDataset';
import SidePanelContentsTask from './SidePanelContentsTask';

function SidePanelContents() {
    const { selectedItem } = usePlaygroundSidePanelState();

    if (selectedItem?.type === 'task') {
        const typedSelectedItem = selectedItem as TPlaygroundTaskSelectionType;
        // TODO: for now, lets just use the appId to get the task. In the future, we should change this
        return <SidePanelContentsTask taskId={typedSelectedItem?.taskId} />;
    } else {
        const typedSelectedItem = selectedItem as TPlaygroundDatasetSelectionType;
        return (
            <SidePanelContentsDataset
                inputOrOutputId={typedSelectedItem?.inputOrOutputId}
                appTaskOrStagingTaskId={typedSelectedItem?.taskId}
            />
        );
    }
}

export default SidePanelContents;
