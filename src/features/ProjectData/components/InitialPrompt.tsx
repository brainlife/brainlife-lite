import ButtonThatAcceptsReactRouterDomLink from '@/components/ButtonThatAcceptsReactRouterDomLink';
import {
    Box,
    Button,
    Card,
    CardActions,
    CardContent,
    CardHeader,
    Icon,
    Link as MuiLink,
    Typography,
} from '@mui/material';
import { Copy, MonitorUp, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

function InitialPrompt() {
    return (
        <Box sx={{ marginBottom: '2rem' }}>
            <Typography sx={{ margin: '1rem 0' }}>Choose an option below to upload data.</Typography>
            <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {[
                    {
                        icon: <Copy />,
                        title: 'Copy from another project',
                        subtitle: 'Search for a project and copy the data over',
                        description: (
                            <>
                                <Typography variant="body2">
                                    If the data in another project is public (or if you have been granted access), you
                                    can copy the data over to your project.
                                </Typography>

                                <Typography variant="body2" sx={{ marginTop: '1rem' }}>
                                    To copy data, navigate to the project you want to copy from, go to the data tab, and
                                    select the data you want to copy. Then, click the copy button.
                                </Typography>
                            </>
                        ),
                        actions: (
                            <ButtonThatAcceptsReactRouterDomLink
                                variant="contained"
                                fullWidth
                                to={`/projects/public`}
                                component={Link}
                                disableElevation
                                size="small"
                            >
                                Find projects
                            </ButtonThatAcceptsReactRouterDomLink>
                        ),
                    },
                    {
                        icon: <Users />,
                        title: 'Import public datasets',
                        subtitle: 'Import from public datasets offered via datalad',
                        description: (
                            <>
                                <Typography variant="body2">
                                    You can import public datasets from the datasets page. You can choose dataset
                                    published on OpenNeuro, FCP/INDI and other datasources made available by{' '}
                                    <MuiLink href="https://datalad.org/" target="_blank">
                                        Datalad
                                    </MuiLink>
                                </Typography>
                            </>
                        ),
                        actions: (
                            <ButtonThatAcceptsReactRouterDomLink
                                variant="contained"
                                fullWidth
                                disableElevation
                                size="small"
                                component={Link}
                                to="/collections"
                            >
                                Go to public collections
                            </ButtonThatAcceptsReactRouterDomLink>
                        ),
                    },
                    {
                        icon: <MonitorUp />,
                        title: 'Upload Data From Files',
                        subtitle: 'Upload data data to brainlife directly from your computer',
                        description: (
                            <>
                                <Typography variant="body2">
                                    If you have data files that are compatible with certain brainlife datatypes, you can
                                    upload directly from your computer via the web UI.
                                </Typography>
                                <Typography variant="body2" color="warning" sx={{ marginTop: '1rem' }}>
                                    This feature is currently unavailable. Please come back later
                                </Typography>
                            </>
                        ),
                        actions: (
                            <Button variant="contained" fullWidth disabled disableElevation size="small">
                                Get started
                            </Button>
                        ),
                    },
                    {
                        icon: <Typography>ez</Typography>,
                        title: 'Upload From ezBIDS',
                        subtitle: 'Upload DICOM files to brainlife using ezBIDS ',
                        description: (
                            <>
                                <Typography variant="body2">
                                    If you have a set of DICOM files, you can upload them using <b>ezBIDS</b>: an online
                                    DICOM to BIDS conversion/organizing tool.
                                </Typography>

                                <Typography variant="body2" color="warning" sx={{ marginTop: '2rem' }}>
                                    This feature is currently unavailable. Please come back later
                                </Typography>
                            </>
                        ),
                        actions: (
                            <Button variant="contained" fullWidth disabled disableElevation size="small">
                                Get started
                            </Button>
                        ),
                    },
                ].map(({ icon, title, subtitle, description, actions }, index) => (
                    <Card
                        key={index}
                        sx={{
                            flex: '0 1 250px',
                            borderTop: '4px solid',
                            padding: '1rem',
                            borderColor: 'primary.light',
                            boxShadow: '0 4px 20px rgba(50, 110, 70, 0.2)',
                            display: 'flex',
                            flexDirection: 'column',
                        }}
                    >
                        <CardHeader
                            sx={{ padding: '0.5rem' }}
                            avatar={<Icon>{icon}</Icon>}
                            title={title}
                            subheader={subtitle}
                        />
                        <CardContent sx={{ padding: '0.5rem' }}>{description}</CardContent>
                        <CardActions sx={{ marginTop: 'auto', padding: '0.5rem' }}>{actions}</CardActions>
                    </Card>
                ))}
            </Box>
        </Box>
    );
}

export default InitialPrompt;
