import useGetProjectById from '@/hooks/useGetProjectById';
import {
    Accordion,
    TableContainer,
    Table,
    TableFooter,
    TableRow,
    TableCell,
    AccordionSummary,
    AccordionDetails,
    TableBody,
    Typography,
    TableHead,
    Box,
} from '@mui/material';
import { ChevronDown, PlusIcon } from 'lucide-react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { TSelectionType } from '../ProjectProcesses';
import { useSnackbar } from 'notistack';
import useCreatePlayground from '@/hooks/useCreatePlayground';
import LoadingButton from '@/components/LoadingButton';
import { projectQueries } from '@/hooks/projectQueries';
import { useQuery } from '@tanstack/react-query';
function ProcessesTableFooter({
    onSelectPlayground,
    selectedPlaygroundId,
}: {
    onSelectPlayground: (item: TSelectionType) => void;
    selectedPlaygroundId: TSelectionType;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { enqueueSnackbar } = useSnackbar();
    const { mutate, isPending } = useCreatePlayground(projectId);

    const playgrounds = useMemo(() => {
        return data?.pipelines?.playgroundConfig?.playgrounds || [];
    }, [data?.pipelines?.playgroundConfig?.playgrounds]);

    const handleCreatePlayground = () => {
        mutate(undefined, {
            onSuccess: () => {
                enqueueSnackbar({
                    variant: 'success',
                    message: 'Playground created successfully',
                });
            },
            onError: (err) => {
                enqueueSnackbar({
                    variant: 'error',
                    message: 'Failed to create playground',
                });
                console.error(err);
            },
        });
    };

    return (
        <TableFooter sx={{ position: 'sticky', bottom: 0, width: '100%' }}>
            <TableRow>
                <TableCell colSpan={7} sx={{ padding: 0, border: 'none' }}>
                    <Accordion
                        variant="outlined"
                        sx={{
                            width: '100%',
                            minHeight: '0px',
                            borderRadius: '0px !important',
                            border: 'none',
                            bgcolor: '#f5f5f5',
                        }}
                    >
                        <AccordionSummary
                            sx={{ minHeight: '0px', bgcolor: '#f5f5f5', ':hover': { filter: 'brightness(0.9)' } }}
                            expandIcon={<ChevronDown />}
                            slotProps={{ content: { sx: { margin: '8px 0' } } }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                }}
                            >
                                <Typography variant="body2">Playgrounds</Typography>
                                <LoadingButton
                                    isLoading={isPending}
                                    onClick={handleCreatePlayground}
                                    size="small"
                                    color="primary"
                                    loaderSize={18}
                                    variant="contained"
                                    loadingColor="secondary"
                                    sx={{ fontSize: '10px', marginLeft: '1rem', minWidth: '126px', width: '126px' }}
                                    disableElevation
                                    component="span"
                                >
                                    <PlusIcon size={16} />
                                    Add playground
                                </LoadingButton>
                            </Box>
                        </AccordionSummary>
                        <AccordionDetails sx={{ padding: 0, margin: 0 }}>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ padding: '4px 8px' }}>
                                                <Typography variant="body2" sx={{ padding: '0 8px' }}>
                                                    Name
                                                </Typography>
                                            </TableCell>
                                            <TableCell sx={{ padding: '4px 8px' }}>Created</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {playgrounds.map((playground) => (
                                            <TableRow
                                                key={playground._id}
                                                onClick={() => {
                                                    if (selectedPlaygroundId?.id === playground._id) {
                                                        onSelectPlayground(null);
                                                    } else {
                                                        onSelectPlayground({ type: 'playground', id: playground._id });
                                                    }
                                                }}
                                                sx={{
                                                    bgcolor:
                                                        selectedPlaygroundId?.id === playground._id
                                                            ? 'secondary.light'
                                                            : 'white',
                                                    ':hover': {
                                                        filter: 'brightness(0.9)',
                                                        cursor: 'pointer',
                                                        bgcolor:
                                                            selectedPlaygroundId?.id === playground._id
                                                                ? 'secondary.light'
                                                                : 'grey.100',
                                                    },
                                                }}
                                            >
                                                <TableCell sx={{ padding: '8px' }}>
                                                    <Typography variant="body2" sx={{ padding: '0 8px' }}>
                                                        {playground.name}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell sx={{ padding: '8px' }}>
                                                    {playground.create_date &&
                                                        new Date(playground.create_date).toDateString()}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                            {playgrounds.length === 0 && (
                                <Typography color="warning" variant="body2" sx={{ padding: '8px 1rem' }}>
                                    No playgrounds
                                </Typography>
                            )}
                        </AccordionDetails>
                    </Accordion>
                </TableCell>
            </TableRow>
        </TableFooter>
    );
}

export default ProcessesTableFooter;
