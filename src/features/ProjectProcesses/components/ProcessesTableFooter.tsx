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
} from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

function ProcessesTableFooter() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);

    const playgrounds = useMemo(() => {
        return data?.pipelines?.playgroundConfig?.playgrounds || [];
    }, [data?.pipelines?.playgroundConfig?.playgrounds]);

    return (
        <TableFooter sx={{ position: 'sticky', bottom: 0, width: '100%' }}>
            <TableRow>
                <TableCell colSpan={6} sx={{ padding: 0, border: 'none' }}>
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
                        >
                            Playgrounds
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
                                            <TableCell sx={{ padding: '4px 8px' }}>Create Date</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {playgrounds.map((playground) => (
                                            <TableRow
                                                key={playground._id}
                                                sx={{
                                                    bgcolor: '#f5f5f5',
                                                    ':hover': { filter: 'brightness(0.9)', cursor: 'pointer' },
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
