import { SidePanelProvider } from '@/components/SidePanelProvider';
import { Box } from '@mui/material';
import ProjectProcessingPipeline from './components/ProjectProcessingPipeline';
import usePipelineSidePanelState from './hooks/usePipelineSidePanelState';
import { useEffect, useRef, useState } from 'react';
import SidePanelContents from './components/SidePanelContents';

function ProjectPipeline() {
    const { selectedItem, size } = usePipelineSidePanelState();

    const pageRef = useRef<HTMLDivElement>(null);
    const [offsetTopPage, setOffsetTopPage] = useState(0);
    useEffect(() => {
        if (pageRef.current) {
            setOffsetTopPage(pageRef.current.offsetTop);
        }
    }, []);

    return (
        <Box sx={{ display: 'flex' }} ref={pageRef}>
            <ProjectProcessingPipeline />
            <Box sx={{ height: `calc(100vh - ${offsetTopPage}px)` }}>
                <SidePanelProvider open={!!selectedItem} size={size}>
                    <SidePanelContents />
                </SidePanelProvider>
            </Box>
        </Box>
    );
}

export default ProjectPipeline;
