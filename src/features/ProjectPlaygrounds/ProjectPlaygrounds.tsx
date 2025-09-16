import { projectQueries } from '@/hooks/projectQueries';
import useCreatePlayground from '@/hooks/useCreatePlayground';
import {
    Box,
    Button,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { PlusIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useNavigate, useParams } from 'react-router-dom';

function ProjectPlaygrounds() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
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

    return (
        <Card sx={{ mt: 2, mb: 4, borderRadius: 0, borderTop: '4px solid', borderColor: 'primary.light' }}>
            <CardContent>
                <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Box>
                        <Typography>Playgrounds</Typography>
                        <Typography color="grey" variant="body2">
                            Use playgrounds to test out apps on data, see app outputs, and debug your above pipeline.
                        </Typography>
                    </Box>
                    <Box>
                        <Button
                            loading={isPending}
                            onClick={handleCreatePlayground}
                            size="small"
                            disableElevation
                            variant="contained"
                            style={{ width: '160px' }}
                        >
                            <PlusIcon size={14} />
                            New playground
                        </Button>
                    </Box>
                </Box>
                <Box mt={2}>
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Name</TableCell>
                                    <TableCell>Created</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {playgrounds.map((playground) => {
                                    const createdDate = new Date(playground.create_date || '');
                                    return (
                                        <TableRow
                                            key={playground._id}
                                            style={{ marginBottom: '8px' }}
                                            sx={{ ':hover': { bgcolor: 'lightgray', cursor: 'pointer' } }}
                                            onClick={() => {
                                                navigate(
                                                    `/projects/${projectId}/processing/playgrounds/${playground._id}`
                                                );
                                            }}
                                        >
                                            <TableCell>{playground.name || ''}</TableCell>
                                            <TableCell>{createdDate.toLocaleDateString()}</TableCell>
                                        </TableRow>
                                    );
                                })}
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
    );
}

export default ProjectPlaygrounds;
