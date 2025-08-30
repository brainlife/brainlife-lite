import LoadingButton from '@/components/LoadingButton';
import useCreatePlayground from '@/hooks/useCreatePlayground';
import useGetProjectById from '@/hooks/useGetProjectById';
import useGetRulesForProject from '@/hooks/useGetRulesForProject';
import theme from '@/theme';
import { ChakraProvider } from '@chakra-ui/react';
import {
    Box,
    Card,
    CardContent,
    Link as MuiLink,
    Paper,
    Skeleton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableRow,
    Typography,
} from '@mui/material';
import { PlusIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ProjectProcessingPipeline from '../ProjectProcessingPipeline/ProjectProcessingPipeline';
import useGetDatasetsForProject from '@/hooks/useGetDatasetForProject';
import InitialPrompt from './components/InitialPrompt';

function ProjectProcessing() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useGetProjectById(projectId);
    const { data: rules, isLoading: getRulesIsLoading } = useGetRulesForProject(projectId);
    const { enqueueSnackbar } = useSnackbar();
    const { mutate, isPending } = useCreatePlayground(projectId);
    const { data: datasets } = useGetDatasetsForProject(projectId, undefined);
    const navigate = useNavigate();

    const handleCreatePlayground = () => {
        mutate(undefined, {
            onSuccess: () => {
                enqueueSnackbar({
                    variant: 'success',
                    message: 'Playground created',
                });
            },
            onError: (err) => {
                enqueueSnackbar({
                    variant: 'error',
                    message: 'There was an error',
                });
                console.error(err);
            },
        });
    };

    const playgrounds = data?.pipelines?.playgroundConfig?.playgrounds || [];

    if (isLoading || getRulesIsLoading) {
        return (
            <Box mt={2}>
                <Skeleton height="20vh" style={{ transformOrigin: '0 0', transform: 'none', marginBottom: '2rem' }} />
                <Skeleton height="55vh" style={{ transformOrigin: '0 0', transform: 'none' }} />
            </Box>
        );
    }

    const numPipelines = data?.pipelines?.playgroundConfig?.playgrounds.length ?? 0;
    const numRules = rules?.length;

    if (datasets?.datasets.length === 0) {
        return (
            <Typography sx={{ margin: '1rem 0' }}>
                No datasets have been added to the project yet. To get started, go to{' '}
                <MuiLink
                    component={Link}
                    to={`/projects/${projectId}/data`}
                    underline="hover"
                    color="info"
                    sx={{ ':hover': { cursor: 'pointer' } }}
                >
                    Data
                </MuiLink>
                .
            </Typography>
        );
    }

    if (numRules === 0 && numPipelines === 0) {
        return <InitialPrompt />;
    }

    return (
        <Box>
            <Card sx={{ mt: 2, mb: 4, borderRadius: 0, borderTop: '4px solid', borderColor: 'primary.light' }}>
                <CardContent>
                    <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Box>
                            <Typography>Playgrounds</Typography>
                            <Typography color="grey" variant="body2">
                                Use playgrounds to test out apps on data, see app outputs, and debug your above
                                pipeline.
                            </Typography>
                        </Box>
                        <Box>
                            <LoadingButton
                                isLoading={isPending}
                                onClick={handleCreatePlayground}
                                size="small"
                                color="info"
                                variant="contained"
                                style={{ width: '160px' }}
                            >
                                <PlusIcon size={14} />
                                New playground
                            </LoadingButton>
                        </Box>
                    </Box>
                    <Box mt={2}>
                        <TableContainer component={Paper}>
                            <Table size="small">
                                <TableBody>
                                    {playgrounds.map((playground) => (
                                        <TableRow
                                            key={playground._id}
                                            style={{ marginBottom: '8px' }}
                                            sx={{ ':hover': { bgcolor: 'lightgray', cursor: 'pointer' } }}
                                            onClick={() => {
                                                navigate(
                                                    `/projects/${projectId}/processing/playground/${playground._id}`
                                                );
                                            }}
                                        >
                                            <TableCell>{playground.name || ''}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        {playgrounds.length === 0 && (
                            <Typography color="warning" variant="body2">
                                You have no playgrounds.
                            </Typography>
                        )}
                    </Box>
                </CardContent>
            </Card>

            <Card sx={{ mb: 4, borderRadius: 0, borderTop: '4px solid', borderColor: 'primary.light' }}>
                <CardContent sx={{ padding: 0, paddingBottom: '0 !important' }}>
                    <ChakraProvider theme={theme}>
                        <ProjectProcessingPipeline />
                    </ChakraProvider>
                </CardContent>
            </Card>
        </Box>
    );
}

export default ProjectProcessing;
