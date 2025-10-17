import ExpandableText from '@/components/ExpandableText';
import { Box, Button, Chip, Divider, Icon, Paper, Typography } from '@mui/material';
import { Flame, Users } from 'lucide-react';
import DashboardCard from './Card';

const popularApps = [
    {
        name: 'Freesurfer',
        description:
            'Freesurfer segments the t1w anatomical data into functionally different parts of the brain. Segmentation/parcellation can then be fed to many other subsequent analysis.',
        numRuns: Math.floor(Math.random() * 1000) + 1,
    },
    {
        name: 'FSL Anat (T1)',
        description:
            'fsl_anat (https://fsl.fmrib.ox.ac.uk/fsl/fslwiki/fsl_anat) provides a general pipeline for processing anatomical images (e.g. T1-weighted scans).',
        numRuns: Math.floor(Math.random() * 1000) + 1,
    },
    {
        name: 'Align T1 to ACPC Plane (HCP-based)',
        description:
            'This app will align a T1w image to the ACPC plane (specifically, the MNI152_T1_1mm template from FSL using a 6 DOF alignment via FSL commands. This protocol was adapted from the HCP Preprocessing Pipeline (https://github.com/Washington-University/HCPpipelines.git). Requires a T1w image input and outputs an acpc_aligned T1w image.',
        numRuns: Math.floor(Math.random() * 1000) + 1,
    },
    {
        name: 'Crop and Reorient T1',
        description:
            "This application will crop and reorient the T1 image to standard orientation and FOV using FSL's fslreorient2std and robustfov.",
        numRuns: Math.floor(Math.random() * 1000) + 1,
    },
];

function CardExplore() {
    return (
        <DashboardCard title="Explore" titleIcon={<Flame size={20} />}>
            <Box sx={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <Box sx={{ display: 'flex', gap: 0.5, my: 1 }}>
                    <Chip
                        component={Button}
                        size="small"
                        label="Popular Apps"
                        color="primary"
                        variant="filled"
                        sx={{ textTransform: 'none', cursor: 'pointer' }}
                    />
                    <Chip
                        component={Button}
                        size="small"
                        label="Popular Collections"
                        variant="outlined"
                        sx={{ textTransform: 'none', cursor: 'pointer' }}
                    />
                    <Chip
                        component={Button}
                        size="small"
                        label="Used Apps"
                        variant="outlined"
                        sx={{ textTransform: 'none', cursor: 'pointer' }}
                    />
                </Box>
                <Box sx={{ overflowY: 'auto', pr: 1 }} className="sleek-scrollbar">
                    {popularApps.map((app) => (
                        <Paper key={app.name} sx={{ mb: 1.5, p: 1 }} variant="outlined">
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="body1" fontWeight="bold">
                                    {app.name}{' '}
                                </Typography>
                                <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
                                    <Flame size={16} style={{ marginRight: '4px' }} />
                                    {app.numRuns} runs
                                </Typography>
                            </Box>
                            <ExpandableText variant="body2" sx={{ color: 'gray' }}>
                                {app.description}
                            </ExpandableText>
                            <Box sx={{ my: 1 }}>
                                <Button
                                    variant="contained"
                                    disableElevation
                                    size="small"
                                    sx={{ fontSize: '12px', textTransform: 'none', padding: '4px 6px' }}
                                >
                                    View App
                                </Button>
                            </Box>
                        </Paper>
                    ))}
                </Box>
            </Box>
        </DashboardCard>
    );
}

export default CardExplore;
