import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { Box, Icon } from '@mui/material';
import { GripVertical } from 'lucide-react';
import { forwardRef, useEffect } from 'react';
import SidePanelContents from './SidePanelContents';

const Ref = forwardRef(function SidePanel(
    {
        selectedTask,
        width,
        expanded,
        onToggleExpand,
        onStartResizing,
        onCloseSidePanel,
    }: {
        selectedTask: IFlowchartTask | undefined;
        width: number;
        expanded: boolean;
        onToggleExpand: () => void;
        onStartResizing: (mouseDownEvent: React.MouseEvent<HTMLDivElement>) => void;
        onCloseSidePanel: () => void;
    },
    ref
) {
    useEffect(() => {
        if (expanded && !selectedTask) {
            onToggleExpand();
        } else if (!expanded && selectedTask) {
            onToggleExpand();
        }
    }, [expanded, onToggleExpand, selectedTask]);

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
            <SidePanelContents selectedTask={selectedTask} onCloseSidePanel={onCloseSidePanel} />
        </Box>
    );
});

export default Ref;
