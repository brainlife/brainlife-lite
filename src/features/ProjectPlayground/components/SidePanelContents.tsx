import usePlaygroundSidePanelState from '../hooks/usePlaygroundSidePanelState';
import SidePanelContentsDataset from './SidePanelContentsDataset';
import SidePanelContentsTask from './SidePanelContentsTask';

function SidePanelContents() {
    const { selectedItem } = usePlaygroundSidePanelState();

    if (selectedItem?.type === 'task') {
        // TODO: for now, lets just use the appId to get the task. In the future,
        // we should chnage this
        return <SidePanelContentsTask appId={selectedItem?.id} />;
    } else {
        return <SidePanelContentsDataset datatypeId={selectedItem?.id} />;
    }
}

export default SidePanelContents;
