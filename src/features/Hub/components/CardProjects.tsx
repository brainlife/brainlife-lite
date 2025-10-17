import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import UserProfile from '@/components/AvatarProfile/UserProfile';
import {
    Box,
    Button,
    Chip,
    Divider,
    Icon,
    Link,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Paper,
    Typography,
} from '@mui/material';
import { PieChart } from '@mui/x-charts';
import { FolderIcon } from 'lucide-react';

function CardProjects() {
    return (
        <Paper
            sx={{
                padding: '1rem',
                borderTop: '4px solid',
                borderTopColor: 'primary.main',
                boxSizing: 'border-box',
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center' }} mb={2}>
                <Icon
                    sx={{
                        marginRight: '8px',
                        bgcolor: 'secondary.light',
                        padding: '4px',
                        borderRadius: '4px',
                    }}
                >
                    <FolderIcon size={20} />
                </Icon>
                <Typography variant="h6">Projects</Typography>
            </Box>
            <Divider />
            <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: '30% 1fr', overflow: 'hidden', height: '100%' }}>
                    <List sx={{ overflowY: 'auto', mr: 0.5, backgroundColor: 'grey.50' }} className="sleek-scrollbar">
                        <ListItem disablePadding sx={{ borderLeft: '4px solid', borderLeftColor: 'primary.main' }}>
                            <ListItemButton>
                                <ListItemText
                                    primary="NKI"
                                    secondary="Enahnced Nathan Kline Institute Rockland Sample - Hosted by INDI"
                                />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton>
                                <ListItemText
                                    primary="O3D"
                                    secondary="O3D (Open Diffusion Data and Derivative) is a reference repository for precision connectome mapping..."
                                />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton>
                                <ListItemText
                                    primary="Phenomics LA5c Studu"
                                    secondary="Openneuro / UCLA Consortium for Neuropsychiatric Phenomics LA5c Study (ds000030_R1.0.5)"
                                />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton>
                                <ListItemText
                                    primary="IXI"
                                    secondary="Information eXtraction from Images (EPSRC GR/S21533/02)"
                                />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton>
                                <ListItemText
                                    primary="Human Olfactory Atlases"
                                    secondary="This repository contains: -Probabilistic atlas of the lateral olfactory tracts based on probabilisti..."
                                />
                            </ListItemButton>
                        </ListItem>
                    </List>
                    <Box
                        sx={{
                            overflowY: 'auto',
                            padding: '1rem',
                            display: 'flex',
                        }}
                        className="sleek-scrollbar"
                    >
                        <Box mr={2}>
                            <Box>
                                <Link underline="hover" sx={{ cursor: 'pointer' }}>
                                    <Typography variant="h6">NKI</Typography>
                                    <Typography variant="body2" color="grey">
                                        Enahnced Nathan Kline Institute Rockland Sample - Hosted by INDI
                                    </Typography>
                                </Link>
                            </Box>
                            <Box sx={{ my: 0.5, display: 'flex', gap: 0.5 }}>
                                <Chip label="Public" size="small" />
                                <Chip label="Group ID: 178" size="small" />
                                <Chip label="Created: 5/29/2018" size="small" />
                            </Box>
                            <Box sx={{ my: 1 }}>
                                <Typography variant="body1">Governance</Typography>
                                <Link
                                    component={Typography}
                                    underline="hover"
                                    variant="body2"
                                    color="info"
                                    sx={{ cursor: 'pointer' }}
                                >
                                    Set up data sharing agreement
                                </Link>
                            </Box>
                            <Box sx={{ my: 1 }}>
                                <Typography variant="body1">Admins</Typography>
                                <AvatarProfileProjectUser userId="178" showUsername />
                                <AvatarProfileProjectUser userId="389" showUsername />
                                <AvatarProfileProjectUser userId="590" showUsername />
                                <AvatarProfileProjectUser userId="789" showUsername />
                            </Box>
                            <Box sx={{ my: 1 }}>
                                <Typography variant="body1">Members</Typography>
                                <AvatarProfileProjectUser userId="178" showUsername />
                                <AvatarProfileProjectUser userId="789" showUsername />
                            </Box>
                            <Box sx={{ my: 1 }}>
                                <Typography variant="body1">Guests</Typography>
                                <Typography variant="body2" color="warning">
                                    No guests
                                </Typography>
                            </Box>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Box sx={{ position: 'relative' }}>
                                <PieChart
                                    width={120}
                                    height={120}
                                    hideLegend
                                    series={[
                                        {
                                            data: [
                                                { id: 0, value: 100, label: 'Completed', color: 'green' },
                                                { id: 1, value: 10, label: 'Failed', color: 'red' },
                                                { id: 2, value: 10, label: 'Running', color: 'blue' },
                                            ],
                                            innerRadius: 40,
                                            outerRadius: 60,
                                            paddingAngle: 2,
                                            cornerRadius: 4,
                                            startAngle: -90,
                                            endAngle: 270,
                                            cx: '50%',
                                            cy: '50%',
                                        },
                                    ]}
                                />
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        top: '50%',
                                        left: '50%',
                                        transform: 'translate(-50%, -50%)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <Typography variant="body1" fontWeight="bold">
                                        {Math.round(Math.random() * 1000)}
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontSize: '12px' }}>
                                        Jobs
                                    </Typography>
                                </Box>
                            </Box>
                            <Box sx={{ position: 'relative' }}>
                                <PieChart
                                    width={120}
                                    height={120}
                                    hideLegend
                                    series={[
                                        {
                                            data: [
                                                { id: 0, value: 23, label: 'anat/t1w', color: 'green' },
                                                { id: 1, value: 12, label: 'func/bold', color: 'blue' },
                                                { id: 2, value: 5, label: 'dwi', color: 'red' },
                                                { id: 3, value: 1, label: 'anat/t2w', color: 'gray' },
                                                { id: 4, value: 1, label: 'anat/flair', color: 'gray' },
                                                { id: 5, value: 1, label: 'anat/pd', color: 'gray' },
                                                { id: 6, value: 1, label: 'anat/t2star', color: 'gray' },
                                                { id: 7, value: 1, label: 'anat/inplaneT2', color: 'gray' },
                                                { id: 8, value: 1, label: 'anat/inplaneT1', color: 'gray' },
                                                { id: 9, value: 1, label: 'anat/inplaneT2star', color: 'gray' },
                                                { id: 10, value: 1, label: 'anat/inplaneT2w', color: 'gray' },
                                                { id: 11, value: 1, label: 'anat/inplaneT1w', color: 'gray' },
                                                { id: 12, value: 1, label: 'anat/inplaneT2star', color: 'gray' },
                                                { id: 13, value: 1, label: 'anat/inplaneT2w', color: 'gray' },
                                                { id: 14, value: 1, label: 'anat/inplaneT1w', color: 'gray' },
                                                { id: 15, value: 1, label: 'anat/inplaneT2star', color: 'gray' },
                                                { id: 16, value: 1, label: 'anat/inplaneT2w', color: 'gray' },
                                                { id: 17, value: 1, label: 'anat/inplaneT1w', color: 'gray' },
                                            ],
                                            innerRadius: 40,
                                            outerRadius: 60,
                                            paddingAngle: 2,
                                            cornerRadius: 4,
                                            startAngle: -90,
                                            endAngle: 270,
                                            cx: '50%',
                                            cy: '50%',
                                        },
                                    ]}
                                />
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        top: '50%',
                                        left: '50%',
                                        transform: 'translate(-50%, -50%)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <Typography variant="body1" fontWeight="bold">
                                        {Math.round(Math.random() * 1000)}
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontSize: '12px' }}>
                                        Datasets
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Paper>
    );
}

export default CardProjects;
