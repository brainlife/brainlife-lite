import { Box, Icon, Stepper, Typography } from '@mui/material';
import { GripVertical } from 'lucide-react';
import { useState } from 'react';
import TaskStep from './TaskStep';

function SidePanel({ selectedRow }: { selectedRow: string | null }) {
    const [expanded, setExpanded] = useState([false, false, true]);

    return (
        <Box
            sx={{
                width: selectedRow ? '40vw' : '0px',
                transition: '300ms ease-in-out',
                display: 'flex',
                overflow: 'hidden',
            }}
        >
            <Box
                sx={{
                    ':hover': { cursor: 'pointer' },
                    height: '100%',
                    width: '12px',
                    bgcolor: 'lightgray',
                    display: 'flex',
                    alignItems: 'center',
                }}
            >
                <Icon sx={{ position: 'relative', left: '-6px' }}>
                    <GripVertical color="grey" />
                </Icon>
            </Box>
            <Box sx={{ pt: 2, pl: 2, pr: 2, pb: 4, width: '100%', overflowY: 'auto' }}>
                <Typography variant="h6">1001 / 1</Typography>
                <Stepper orientation="vertical" activeStep={2} nonLinear>
                    <TaskStep
                        taskName="FSL Anat (T1)"
                        defaultExpanded={false}
                        status="success"
                        branchName="brainlife/app-fsl-anat"
                        version="v1.1"
                    />
                    <TaskStep
                        taskName="FreeSurfer 7.3.2"
                        defaultExpanded={false}
                        status="success"
                        branchName="brainlife/app-freesurfer"
                        version="7.3.2"
                    />
                    <TaskStep
                        taskName="Multi-Atlas Transfer Tool"
                        defaultExpanded={true}
                        status="in-progress"
                        branchName="bacaron/multiatlastt"
                        version="0.0.10"
                    />
                </Stepper>
            </Box>
        </Box>
    );
}

export default SidePanel;
