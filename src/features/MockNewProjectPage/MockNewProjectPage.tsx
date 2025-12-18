import AppRoutesStyles from '@/AppRoutes.styles';
import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import Breadcrumbs from '@/components/Breadcrumbs';
import Datatype from '@/components/Datatype';
import Markdown from '@/components/Markdown/Markdown';
import { Box, Button, Divider, List, ListItem, ListItemButton, ListItemText, Paper, Typography } from '@mui/material';
import { PieChart } from '@mui/x-charts/PieChart';
import { Fullscreen } from 'lucide-react';
import Plot from 'react-plotly.js';

const x =
    'https://brainlife.io/home/o3d\n \n## Data Access Policy\n\nThis project contains datasets from 8 Human Connectome Project subjects (3T and 7T), and 4 subjects from stanford datasets (CC-BY). Before accessing these datasets, you must register at [ConnectomeDB](https://db.humanconnectome.org) and agree to the [HCP Data Use Terms](https://store.humanconnectome.org/data/data-use-terms/) and also agree to [CC-BY](https://creativecommons.org/licenses/by/4.0/)  license terms for stanford datasets.\n\n## Tract evaluation\n\nWe used the LiFE (Linear Fascicle Evaluation) method to optimize each fascicle group generated with tractography. The LiFE method identifies fascicles that successfully contribute to predicting the measured dMRI signal. It has been shown that only a small percentage of the total number of fascicles generated through a single tractography method is supported by the properties of given data set. Because of this we removed all fascicles making no significant contribution to explaining the diffusion measurements. The number of streamlines retained in these optimized fascicles groups ranged about 80,000 (STN96) to 160,000 (HCP90). Only fascicles groups processed using LiFE were used for all subsequent analyses.\n\n## Tract segmentation\n\nWhole brain fascicles groups comprising only the tracts successfully contributing to predicting the measured dMRI signal as evaluated using LiFE were segmented to generated following major human white matter fascicle.\n\n* Anterior thalamic radiation (ATRl) (ATRr)\n* Corticospinal tracts (CSTl) (CSTr)\n* Cingulum - cingulate gyrus (CCgl) (CCgr)\n* Cingulum - hippocampus (CHyl) (CHyr)\n* Forceps major (FMJ)\n* Forceps minor (FMI)\n* Inferior fronto-occipital fasciculus (IFOFl) (IFOFr)\n* Inferior longitudinal fasciculus (ILFl) (ILFr)\n* Superior longitudinal fasciculus (SLFl) (SLFr)\n* Uncinate fasciculus (UFl) (UFr)\n* Superior longitudinal fasciculus - temporal part (SLFTl) (SLFTr)\n\n\n\n| Subjects        | Datasets           | Source | Voxel Size |\n| ------------- |:-------------:| -----:| -----:|\n|0001   | STN   |  FP    |  1.5mm |\n|0002   | STN   |  HT   |   1.5mm |\n|0003   | STN   |  KK    |  1.5mm |\n|0004   | STN   |  MP   |   1.5mm |\n|0005   | HCP3T  | 105115 | 1.25mm |\n|0006   | HCP3T  | 110411 | 1.25mm |\n|0007   | HCP3T  | 111312 | 1.25mm |\n|0008   | HCP3T  | 113619 | 1.25mm |\n|0009   | HCP7T  | 102311 | 1.05mm |\n|0010   | HCP7T  | 109123 | 1.05mm |\n|0011   | HCP7T  | 111312 | 1.05mm |\n|0012   | HCP7T  | 125525 | 1.05mm |\n\n## Data Source\n\nThree diffusion-weighted Magnetic Resonance Imaging datasets (dMRI) were used to generate all the derivatives in the initial repository layout, from publicly available sources. Data were downloaded from online repositories \n\n- http://purl.stanford.edu/rt034xr8593\n- http://purl.stanford.edu/ng782rw8378 \n- https://www.humanconnectome.org/data.\n\nStanford dataset (STN). Four subjects were sampled from data collected at the Stanford Center for Cognitive and Neurobiological Imaging with a 3T General Electric Discovery 750 MRI (General Electric Healthcare), using a \n32-channel head coil (Nova Medical). dMRI data had whole-brain coverage and were acquired with a dual-spin echo diffusion-weighted sequence, using 96 diffusion-weighting directions and gradient strength of 2,000 s/mm2 \n(TE = 96.8 ms). Data spatial resolution was set at 1.5 mm isotropic.  Each dMRI is the average of two measurements (NEX = 2). Ten non-diffusion-weighted images (b = 0) were acquired at the beginning of each scan.\n\nHuman Connectome Project datasets (HCP3T and HCP7T). Seven subjects were sampled from data collected as part of the Human Connectome Project, using Siemens 3T and 7T MRI scanners. Only measurements from the 2,000 s/mm2 shell were extracted from these data and used to generate the data derivatives in our repositories. Data from the 3T and 7T scanners have different properties of resolution (e.g., HCP3T, 90 gradient directions, 1.25 mm isotropic \nresolution and HCP7T, 60 gradient directions, 1.05 mm isotropic resolution) and have been described before as has the processing methods used.\n\n## References\n\nIf using STN data (subject 0001-0004): \n- Pestilli, F.  et al. Evaluation and statistical inference for human   connectomes.  Nat. Methods  11,  1058-1063 (2014).\n\nIf using HCP3T data (subject 0005-0008): \n- Glasser, M. F. et al. The minimal preprocessing pipelines for the  Human Connectome Project. Neuroimage 80, 105-124 (2013).\n\nIf using HCP7T data (subject 0009-0012): \n- Vu, A. T. et al. High resolution whole brain diffusion imaging at 7 T   for the Human Connectome Project. Neuroimage 122, 318-331 (2015)\n';

function MockNewProjectPage() {
    return (
        <Box style={{ paddingTop: '1rem' }} margin={AppRoutesStyles.margin}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'Projects', path: '/projects' },
                    { name: 'My Mock Project', path: '/mock' },
                ]}
            />
            <Box my={1} display="grid" gridTemplateColumns="repeat(12, 1fr)">
                <Box gridArea="1 / 1 / 2 / 10" sx={{ marginRight: '4rem' }}>
                    <Typography variant="h6" gutterBottom>
                        My Mock Project
                    </Typography>
                    <Typography variant="body1" color="text.secondary" gutterBottom mb={2}>
                        Lorem ipsum, dolor sit amet consectetur adipisicing elit. Laudantium voluptas recusandae ad
                        nostrum incidunt neque fuga perferendis. Commodi ea fuga, voluptates saepe minima autem sunt
                        dolorem possimus vero distinctio quod. Lorem ipsum dolor sit amet, consectetur adipisicing elit.
                        Sit ipsum ducimus eaque animi incidunt quasi facilis harum? Ex, dignissimos a magnam quo cumque
                        quas commodi maiores repellendus, numquam inventore magni. Lorem ipsum dolor sit amet
                        consectetur adipisicing elit. Cupiditate perspiciatis sed provident nemo et laborum explicabo
                        omnis modi, totam tempore repellendus beatae id nesciunt obcaecati, perferendis aperiam incidunt
                        eius vel.
                    </Typography>
                    <Box sx={{ width: '100%', mb: 1, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button disableElevation size="small" variant="contained" sx={{ mr: 1 }}>
                            View all project data
                        </Button>
                        <Button disableElevation color="info" size="small" variant="contained">
                            <Fullscreen size={16} style={{ marginRight: '4px' }} />
                            Fullscreen
                        </Button>
                    </Box>
                    <Paper elevation={2} sx={{ padding: 0, height: '500px', display: 'flex' }}>
                        <List disablePadding sx={{ minWidth: '200px', maxWidth: '200px' }}>
                            <ListItem disablePadding>
                                <ListItemButton>
                                    <ListItemText primary="PSOCT" secondary="ROOT/psoct/sub-001_task-xxxx_eeg.oct" />
                                </ListItemButton>
                            </ListItem>
                            <ListItem disablePadding>
                                <ListItemButton>
                                    <ListItemText primary="anat/t1w" secondary="ROOT/anat/sub-001_T1w.nii.gz" />
                                </ListItemButton>
                            </ListItem>
                            <ListItem disablePadding>
                                <ListItemButton>
                                    <ListItemText primary="anat/t2w" secondary="ROOT/anat/sub-001_T2w.nii.gz" />
                                </ListItemButton>
                            </ListItem>
                            <ListItem disablePadding>
                                <ListItemButton>
                                    <ListItemText primary="dwi" secondary="ROOT/dwi/sub-001_dwi.nii.gz" />
                                </ListItemButton>
                            </ListItem>
                        </List>
                        <iframe
                            style={{ width: '100%', height: '100%' }}
                            src="https://neuroglancer.bossdb.io/#!%7B%22dimensions%22:%7B%22x%22:%5B1e-9%2C%22m%22%5D%2C%22y%22:%5B1e-9%2C%22m%22%5D%2C%22z%22:%5B1e-9%2C%22m%22%5D%7D%2C%22position%22:%5B2528.5%2C1478.5%2C0.5%5D%2C%22crossSectionScale%22:4%2C%22projectionScale%22:414213.562373095%2C%22layers%22:%5B%7B%22type%22:%22image%22%2C%22source%22:%22precomputed://s3://bossdb-open-data/gcwensa2024/M2_36541_001_MAG_11000/em%22%2C%22tab%22:%22source%22%2C%22name%22:%22em%22%7D%5D%2C%22showSlices%22:false%2C%22layout%22:%22xy%22%7D"
                        ></iframe>
                    </Paper>
                    <Paper elevation={2} sx={{ padding: 2, borderRadius: 2, mb: 4, mt: 4 }}>
                        <Typography variant="h6">ReadMe</Typography>
                        <Divider orientation="horizontal" sx={{ my: 0.5 }} />
                        <Markdown markdown={x} />
                    </Paper>
                </Box>
                <Box gridArea="1 / 10 / 2 / 13" width="100%">
                    <Box>
                        <Typography variant="body2">Admins</Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', mb: 2 }}>
                            <AvatarProfileProjectUser userId="121" showUsername={true} />
                            <AvatarProfileProjectUser userId="122" showUsername={true} />
                        </Box>
                        <Typography variant="body2">Members</Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', mb: 2 }}>
                            <AvatarProfileProjectUser userId="123" showUsername={true} />
                            <AvatarProfileProjectUser userId="124" showUsername={true} />
                            <AvatarProfileProjectUser userId="125" showUsername={true} />
                            <AvatarProfileProjectUser userId="126" showUsername={true} />
                            <AvatarProfileProjectUser userId="127" showUsername={true} />
                        </Box>
                        <Typography variant="body2">Guests</Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', mb: 2 }}>
                            <AvatarProfileProjectUser userId="128" showUsername={true} />
                            <AvatarProfileProjectUser userId="129" showUsername={true} />
                        </Box>
                    </Box>
                    <Divider orientation="horizontal" sx={{ my: 2 }} />
                    <Box sx={{ width: '100%' }}>
                        <Typography mb={1}>Datatypes in this project</Typography>
                        <Box sx={{ width: '100%' }}>
                            <Datatype
                                name="PSOCT"
                                size="md"
                                supportsGroupAnalysis={true}
                                displayMode="single-line-ellipses"
                                datatypeTags={[]}
                                annotations={[]}
                            />
                            <Datatype
                                name="freesurfer"
                                size="md"
                                supportsValidation={true}
                                supportsGroupAnalysis={true}
                                displayMode="single-line-ellipses"
                                datatypeTags={[]}
                                annotations={[]}
                            />
                            <Datatype
                                name="anat/t1w"
                                size="md"
                                supportsValidation={true}
                                supportsGroupAnalysis={true}
                                displayMode="single-line-ellipses"
                                datatypeTags={[]}
                                annotations={[]}
                            />
                            <Datatype
                                name="anat/t2w"
                                size="md"
                                supportsValidation={true}
                                supportsGroupAnalysis={true}
                                displayMode="single-line-ellipses"
                                datatypeTags={[]}
                                annotations={[]}
                            />
                            <Datatype
                                name="dwi"
                                size="md"
                                supportsValidation={true}
                                supportsGroupAnalysis={true}
                                displayMode="single-line-ellipses"
                                datatypeTags={[]}
                                annotations={[]}
                            />
                            <Datatype
                                name="func/bold"
                                size="md"
                                supportsValidation={true}
                                supportsGroupAnalysis={true}
                                displayMode="single-line-ellipses"
                                datatypeTags={[]}
                                annotations={[]}
                            />
                            <Datatype
                                name="track/tck"
                                size="md"
                                supportsValidation={true}
                                supportsGroupAnalysis={true}
                                displayMode="single-line-ellipses"
                                datatypeTags={[]}
                                annotations={[]}
                            />
                        </Box>
                    </Box>
                    <Divider orientation="horizontal" sx={{ my: 2 }} />
                    <Box>
                        <Typography mb={1} variant="h6">
                            Statistics
                        </Typography>
                        <Box>
                            <Typography variant="body2">Total Walltime (hours)</Typography>
                            <div style={{ width: '100%' }}>
                                <Plot
                                    data={[
                                        {
                                            y: [10, 12, 23, 45, 67],
                                            x: [
                                                'jetstream/slurm4 @ IU',
                                                'xd-wrangler (low nice)',
                                                'gpu1@plab for app Test',
                                                'js-slurm2 (shared)',
                                                'az-slurm1 (shared)',
                                            ],
                                            text: ['0.001', '0.01', '0.1', '1', '10'],
                                            // hoverinfo: 'x+text',
                                            type: 'bar',
                                            orientation: 'v',
                                        },
                                    ]}
                                    layout={{
                                        xaxis: { showgrid: true },
                                        yaxis: {},
                                        width: 300,
                                        height: 250,
                                        margin: {
                                            l: 0,
                                            r: 0,
                                            t: 0,
                                            pad: 0,
                                        },
                                        font: {
                                            size: 8,
                                        },
                                        autosize: true,
                                    }}
                                    config={{ responsive: true }}
                                    style={{ width: '380px', height: '250px' }}
                                />
                            </div>
                        </Box>
                        <Box>
                            <Typography variant="body2">App Execution Counts</Typography>
                            <PieChart
                                width={200}
                                height={200}
                                sx={{
                                    '.MuiPieArcLabel-root': {
                                        fill: 'white !important',
                                    },
                                }}
                                series={[
                                    {
                                        arcLabel: 'value',
                                        data: [
                                            {
                                                id: 0,
                                                value: 10,
                                                label: 'ACPC Align',
                                                color: '#2196f3',
                                            },
                                            {
                                                id: 1,
                                                value: 12,
                                                label: 'LiFE',
                                                color: '#4caf50',
                                            },
                                            {
                                                id: 2,
                                                value: 14,
                                                label: 'Tractography',
                                                color: '#f44336',
                                            },
                                        ],
                                        innerRadius: 0,
                                        outerRadius: 90,
                                        paddingAngle: 0,
                                        cornerRadius: 2,
                                        // cx: '70%',
                                        // cy: '50%',
                                    },
                                ]}
                            />
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default MockNewProjectPage;
