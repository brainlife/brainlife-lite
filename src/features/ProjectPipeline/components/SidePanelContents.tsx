import { Box } from '@mui/material';
import usePipelineSidePanelState from '../hooks/usePipelineSidePanelState';
import SidePanelContentsDatatype from './SidePanelContentsDatatype';
import SidePanelContentsRule from './SidePanelContentsRule';

function SidePanelContents() {
    const { selectedItem } = usePipelineSidePanelState();

    return (
        <Box>
            {selectedItem?.type === 'rule' ? (
                <SidePanelContentsRule ruleId={selectedItem?.id} />
            ) : selectedItem?.type === 'datatype' ? (
                <SidePanelContentsDatatype datatypeId={selectedItem?.id} />
            ) : null}
        </Box>
    );
}

export default SidePanelContents;
