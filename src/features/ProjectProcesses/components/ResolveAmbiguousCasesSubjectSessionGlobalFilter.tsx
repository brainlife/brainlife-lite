import FilteredSubjectSessionGlobalDisplayTable from '@/components/FilteredSubjectSessionGlobalDisplayTable';
import InputDebounced from '@/components/InputDebounced';
import { Accordion, AccordionDetails, AccordionSummary, Box, Card, FormControl, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { useParams } from 'react-router-dom';

interface SubjectSessionGlobalFilterProps {
    subjectFilter: string;
    sessionFilter: string;
    onSubjectFilterChange: (value: string) => void;
    onSessionFilterChange: (value: string) => void;
}

function ResolveAmbiguousCasesSubjectSessionGlobalFilter({
    subjectFilter,
    sessionFilter,
    onSubjectFilterChange,
    onSessionFilterChange,
}: SubjectSessionGlobalFilterProps) {
    const { projectId } = useParams<{ projectId: string }>();

    return (
        <Card>
            <Accordion sx={{ minHeight: '0px' }}>
                <AccordionSummary expandIcon={<ChevronDown />}>
                    <Typography variant="subtitle2">Global Subject/Session Filters</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <Box sx={{ marginBottom: '0.5rem' }}>
                        <Box
                            display="flex"
                            sx={{ width: '100%', justifyContent: 'space-between', marginBottom: '1rem' }}
                        >
                            <FormControl sx={{ width: '49%' }}>
                                <Typography variant="caption" sx={{ display: 'block' }}>
                                    Subject Filter
                                </Typography>
                                <InputDebounced
                                    size="small"
                                    slotProps={{ input: { sx: { fontSize: '12px' } } }}
                                    value={subjectFilter}
                                    onDebouncedChange={onSubjectFilterChange}
                                    placeholder="^100 will submit apps for all subjects that start with 100"
                                />
                            </FormControl>
                            <FormControl sx={{ width: '49%' }}>
                                <Typography variant="caption" sx={{ display: 'block' }}>
                                    Session Filter
                                </Typography>
                                <InputDebounced
                                    size="small"
                                    slotProps={{ input: { sx: { fontSize: '12px' } } }}
                                    value={sessionFilter}
                                    onDebouncedChange={onSessionFilterChange}
                                    placeholder="02 will submit apps for all sessions that contain 02"
                                />
                            </FormControl>
                        </Box>
                        <Box display="flex" flexDirection="column">
                            <Typography variant="body2" sx={{ fontSize: '12px' }} gutterBottom>
                                <span style={{ color: 'green' }}>Green rows indicate included subject/sessions.</span>
                                <br />
                                <span>None colored rows indicate excluded subject/sessions.</span>
                            </Typography>
                            <FilteredSubjectSessionGlobalDisplayTable
                                projectId={projectId || ''}
                                subjectFilterRegex={subjectFilter}
                                sessionFilterRegex={sessionFilter}
                            />
                        </Box>
                    </Box>
                </AccordionDetails>
            </Accordion>
        </Card>
    );
}

export default ResolveAmbiguousCasesSubjectSessionGlobalFilter;
