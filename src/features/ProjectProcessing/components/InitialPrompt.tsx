import { projectQueries } from '@/hooks/projectQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import { Box, Button, Card, CardActions, CardContent, CardHeader, Icon, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Bot, Shapes } from 'lucide-react';
import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function InitialPrompt() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useQuery(projectQueries.detail(projectId));
    const { data: rules, isLoading: getRulesIsLoading } = useQuery(ruleQueries.projects.id(projectId));
    const navigate = useNavigate();

    const numPlaygrounds = data?.pipelines?.playgroundConfig?.playgrounds.length ?? 0;
    const numRules = rules?.length ?? 0;

    const shouldRedirect = !isLoading && !getRulesIsLoading && (numRules > 0 || numPlaygrounds > 0);

    useEffect(() => {
        if (shouldRedirect) {
            navigate(`/projects/${projectId}/processing/${numRules > 0 ? 'pipeline' : 'playgrounds'}`, {
                replace: true,
            });
        }
    }, [shouldRedirect, navigate, projectId, numRules]);

    if (isLoading || getRulesIsLoading) {
        return (
            <Box mt={2}>
                <Skeleton height="20vh" style={{ transformOrigin: '0 0', transform: 'none', marginBottom: '2rem' }} />
                <Skeleton height="55vh" style={{ transformOrigin: '0 0', transform: 'none' }} />
            </Box>
        );
    }

    // we want to redirect but the navigate function is asynchronous, so we dont want to show anything in
    // the meantime
    if (shouldRedirect) {
        return null;
    }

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
                                <Shapes />
                            </Icon>
                        }
                        title="Create a playground"
                        subheader="Manual processing"
                    />
                    <CardContent>
                        <Typography color="gray" variant="body2">
                            For users who just want to play around with their apps and data, or for those who only have
                            a single subject / session. Users manually add data to their playground, and then manually
                            specify the apps to run on that data.
                        </Typography>
                        <Typography color="gray" variant="body2" sx={{ marginTop: '1rem' }}>
                            You can always come back later and create new playgrounds, or modify existing ones.
                        </Typography>
                    </CardContent>
                    <CardActions sx={{ marginTop: 'auto' }}>
                        <Button
                            variant="contained"
                            fullWidth
                            disableElevation
                            size="small"
                            onClick={() => navigate(`/projects/${projectId}/processing/playgrounds`)}
                        >
                            Get started
                        </Button>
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
                            Brainlife looks through every unique subject / session combination and checks if the
                            specified apps can be run on the available data.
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
