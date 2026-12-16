import { IPublicationRelease } from '@/domains/publication/Publication.model';
import { Button, Stack, Typography } from '@mui/material';
import { Plus } from 'lucide-react';

function PublicationSettingsReleaseGroupAnalyses({
    analyses,
}: {
    _id: string;
    analyses: IPublicationRelease['gaarchives'];
}) {
    return (
        <Stack spacing={1}>
            <Button
                variant="contained"
                disableElevation
                color="secondary"
                size="small"
                startIcon={<Plus size={16} />}
                sx={{ alignSelf: 'flex-start' }}
            >
                Group Analysis
            </Button>
            {(analyses || []).map((analysis) => (
                <Typography key={analysis._id} variant="body2" color="text.secondary">
                    {analysis.name}
                </Typography>
            ))}
        </Stack>
    );
}

export default PublicationSettingsReleaseGroupAnalyses;
