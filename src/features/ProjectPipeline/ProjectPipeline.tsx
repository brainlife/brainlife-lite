import { Card, CardContent } from '@mui/material';
import ProjectProcessingPipeline from '../ProjectProcessingPipeline/ProjectProcessingPipeline';

function ProjectPipeline() {
    return (
        <Card sx={{ borderRadius: 0, borderTop: '4px solid', borderColor: 'primary.light', marginTop: '1rem' }}>
            <CardContent sx={{ padding: 0, paddingBottom: '0 !important' }}>
                <ProjectProcessingPipeline />
            </CardContent>
        </Card>
    );
}

export default ProjectPipeline;
