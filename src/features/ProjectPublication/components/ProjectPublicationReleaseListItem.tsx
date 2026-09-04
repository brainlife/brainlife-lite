import { Accordion, AccordionDetails, AccordionSummary, Box, Chip, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { useMemo } from 'react';
import { IPublicationRelease } from '@models/Publication.model';
import ProjectPublicationReleaseSetListItem from '@features/ProjectPublication/components/ProjectPublicationReleaseSetListItem';

function ProjectPublicationReleaseListItem({
    create_date,
    name,
    subjects = 0,
    sessions = 0,
    sets = [],
}: IPublicationRelease) {
    const releasedDate = useMemo(() => {
        return new Date(create_date || '').toLocaleDateString();
    }, [create_date]);

    return (
        <Accordion elevation={0} variant="outlined" sx={{ '&:before': { display: 'none' }, mb: 1 }}>
            <AccordionSummary expandIcon={<ChevronDown size={18} />} sx={{ px: 2, minHeight: 48 }}>
                <Typography variant="subtitle2" fontWeight="bold" color="primary.main" sx={{ mr: 2 }}>
                    Release {name}
                </Typography>
                <Box sx={{ ml: 'auto', display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Chip size="small" label={`Released: ${releasedDate}`} color="primary" variant="outlined" />
                    <Chip size="small" label={`${subjects} subjects`} color="info" variant="outlined" />
                    <Chip size="small" label={`${sessions} sessions`} color="info" variant="outlined" />
                </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ px: 2, pt: 0, pb: 2 }}>
                <Box sx={{ ml: 1 }}>
                    {sets.length === 0 && (
                        <Typography color="warning.main" variant="body2">
                            No data for this release
                        </Typography>
                    )}
                    {sets.map((set) => (
                        <Box key={set?._id} sx={{ mb: 0.5 }}>
                            <ProjectPublicationReleaseSetListItem {...set} />
                        </Box>
                    ))}
                </Box>
            </AccordionDetails>
        </Accordion>
    );
}

export default ProjectPublicationReleaseListItem;
