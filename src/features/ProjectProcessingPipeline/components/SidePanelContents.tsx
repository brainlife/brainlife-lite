import usePipelineSidePanelState from '../hooks/usePipelineSidePanelState';
import SidePanelContentsDatatype from './SidePanelContentsDatatype';
import SidePanelContentsRule from './SidePanelContentsRule';

function SidePanelContents() {
    const { selectedItem } = usePipelineSidePanelState();

    if (!selectedItem) {
        return null;
    }

    if (selectedItem?.type === 'automation') {
        return <SidePanelContentsRule ruleId={selectedItem?.ruleId} />;
    } else {
        return (
            <SidePanelContentsDatatype
                datatypeId={selectedItem?.datatypeId}
                datatypeTags={selectedItem?.datatypeTags}
            />
        );
    }
}

export default SidePanelContents;
