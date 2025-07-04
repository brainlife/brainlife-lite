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
    Link,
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
import { useNavigate, useParams } from 'react-router-dom';
import ProjectProcessingPipeline from '../ProjectProcessingPipeline/ProjectProcessingPipeline';

function ProjectProcessing() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useGetProjectById(projectId);
    const { data: rules, isLoading: getRulesIsLoading, isError: getRulesIsError } = useGetRulesForProject(projectId);
    const { enqueueSnackbar } = useSnackbar();
    const { mutate, isPending } = useCreatePlayground(projectId);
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

    if (numRules === 0 && numPipelines === 0) {
        return (
            <Box my={2}>
                <Typography>
                    To get started automatically preprocessing your data,{' '}
                    <Link color="info" onClick={() => alert('create pipeline!')}>
                        start a pipeline
                    </Link>{' '}
                    or test out apps and data by{' '}
                    <Link color="info" onClick={handleCreatePlayground}>
                        creating a playground
                    </Link>
                </Typography>
            </Box>
        );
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
