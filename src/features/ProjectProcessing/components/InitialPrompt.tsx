import { Box, Button, Card, CardActions, CardContent, CardHeader, Icon, Typography } from '@mui/material';
import { Bot, Cog } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import NewCustomProcessButton from '../../ProjectProcessingPipeline/components/NewCustomProcessButton';

function InitialPrompt() {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();

    return (
        <Box>
            <Typography sx={{ margin: '1rem 0' }}>Choose an option below to start processing your data.</Typography>
            <Box sx={{ display: 'flex', gap: 4 }}>
                <Card
                    sx={{
                        width: '30%',
                        borderTop: '4px solid',
                        padding: '1rem',
                        borderColor: 'primary.light',
                        boxShadow: '0 4px 20px rgba(50, 110, 70, 0.2)',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    <CardHeader
                        avatar={
                            <Icon>
                                <Cog />
                            </Icon>
                        }
                        title="Start processing data"
                        subheader="Manual / exploratory"
                    />
                    <CardContent>
                        <Typography color="gray" variant="body2">
                            Stage data for a subject/session and run apps without setting up automation. Useful for
                            exploring apps on a single subject/session or iterating before you build a pipeline.
                        </Typography>
                        <Typography color="gray" variant="body2" sx={{ marginTop: '1rem' }}>
                            You can always come back later and build a pipeline to automate processing across your data,
                            or manually process the outputs created by a pipeline.
                        </Typography>
                    </CardContent>
                    <CardActions sx={{ marginTop: 'auto' }}>
                        <NewCustomProcessButton variant="contained" fullWidth disableElevation size="small">
                            Get started
                        </NewCustomProcessButton>
                    </CardActions>
                </Card>
                <Card
                    sx={{
                        width: '30%',
                        padding: '1rem',
                        borderTop: '4px solid',
                        borderColor: 'primary.light',
                        boxShadow: '0 4px 20px rgba(50, 110, 70, 0.2)',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    <CardHeader
                        avatar={
                            <Icon>
                                <Bot />
                            </Icon>
                        }
                        title="Build your pipeline"
                        subheader="Automatic processing"
                    />
                    <CardContent>
                        <Typography color="gray" variant="body2" gutterBottom>
                            For users that already know which apps they want to run, and want to automate the running of
                            apps on large amounts of data.
                        </Typography>
                        <Typography color="gray" variant="body2" sx={{ marginTop: '1rem' }}>
                            Brainlife checks if the specified apps can be run on the available data for each unique
                            subject/session combination.
                        </Typography>
                    </CardContent>
                    <CardActions sx={{ marginTop: 'auto' }}>
                        <Button
                            variant="contained"
                            fullWidth
                            disableElevation
                            size="small"
                            onClick={() => navigate(`/projects/${projectId}/processing/pipeline`)}
                        >
                            Get started
                        </Button>
                    </CardActions>
                </Card>
            </Box>
        </Box>
    );
}

export default InitialPrompt;
