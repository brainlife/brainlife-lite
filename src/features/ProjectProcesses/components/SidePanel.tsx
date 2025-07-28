import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { Box, Icon } from '@mui/material';
import { GripVertical } from 'lucide-react';
import { useEffect, useRef } from 'react';
import useSidePanelSize from '../hooks/useSidePanelState';
import SidePanelContents from './SidePanelContents';

function SidePanel({
    selectedTask,
    onCloseSidePanel,
}: {
    selectedTask: IFlowchartTask | undefined;
    onCloseSidePanel: () => void;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const { onStartResizing, openSidePanel, closeSidePanel, width, expanded } = useSidePanelSize(ref);

    useEffect(() => {
        if (expanded && !selectedTask) {
            closeSidePanel();
        } else if (!expanded && selectedTask) {
            openSidePanel();
        }
    }, [expanded, openSidePanel, closeSidePanel, selectedTask]);

    return (
        <Box
            ref={ref}
            style={{ transition: '300ms ease-in-out' }}
            sx={{
                height: '100%',
                width: width,
                display: 'flex',
                overflow: 'hidden',
            }}
        >
            <Box
                sx={{
                    ':hover': { cursor: 'col-resize' },
                    height: '100%',
                    width: '12px',
                    bgcolor: '#f1f1f1',
                    display: 'flex',
                    alignItems: 'center',
                }}
                onMouseDown={onStartResizing}
            >
                <Icon sx={{ position: 'relative', left: '-6px' }}>
                    <GripVertical color="grey" />
                </Icon>
            </Box>
            {expanded && <SidePanelContents selectedTask={selectedTask} onCloseSidePanel={onCloseSidePanel} />}
        </Box>
    );
}

export default SidePanel;
