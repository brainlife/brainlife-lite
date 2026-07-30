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
import { useParams } from 'react-router-dom';
import { projectQueries } from '@/hooks/projectQueries';
import { useQuery } from '@tanstack/react-query';
import NewCustomProcessButton from '@/features/ProjectProcessingPipeline/components/NewCustomProcessButton';
import useProcessesSidePanelState from '../hooks/useProcessesSidePanelState';
import { instanceQueries } from '@/hooks/instanceQueries';

function ProcessesTableFooter() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { selectedItem, open, close } = useProcessesSidePanelState();
    const { data: processes = [] } = useQuery(instanceQueries.project.customInstances(project?.group_id));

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
                        defaultExpanded={!!selectedItem && selectedItem.type === 'playground'}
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
                                <Typography variant="body2" sx={{ mr: 1 }}>
                                    Custom Processes
                                </Typography>
                                <NewCustomProcessButton
                                    size="small"
                                    color="primary"
                                    variant="contained"
                                    sx={{ fontSize: '10px' }}
                                    disableElevation
                                    component="span"
                                >
                                    <PlusIcon size={16} style={{ marginRight: '4px' }} />
                                    New Custom Process
                                </NewCustomProcessButton>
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
                                        {processes.map((process) => (
                                            <TableRow
                                                key={process._id}
                                                onClick={() => {
                                                    if (!process._id) return;
                                                    if (selectedItem?.id === process._id) {
                                                        close();
                                                    } else {
                                                        open({ type: 'playground', id: process._id });
                                                    }
                                                }}
                                                sx={{
                                                    bgcolor:
                                                        selectedItem?.id === process._id ? 'secondary.light' : 'white',
                                                    ':hover': {
                                                        filter: 'brightness(0.9)',
                                                        cursor: 'pointer',
                                                        bgcolor:
                                                            selectedItem?.id === process._id
                                                                ? 'secondary.light'
                                                                : 'grey.100',
                                                    },
                                                }}
                                            >
                                                <TableCell sx={{ padding: '8px' }}>
                                                    <Typography variant="body2" sx={{ padding: '0 8px' }}>
                                                        {process.name}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell sx={{ padding: '8px' }}>
                                                    {process.create_date &&
                                                        new Date(process.create_date).toDateString()}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                            {processes.length === 0 && (
                                <Typography color="warning" variant="body2" sx={{ padding: '8px 1rem' }}>
                                    No custom processes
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
