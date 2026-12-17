import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { projectQueries } from '@/domains/project/projectQueries';
import { reviewConfigs, ReviewConfig } from './review';
import ReviewAssessmentImages from './ReviewAssessmentImages';
import ReviewControls from './ReviewControls';
import { useDiscoveredReview } from './hooks/useDiscoveredReview';
import { useReviewSession } from './hooks/useReviewSession';

export default function CompetitionReview() {
    const { projectId = '' } = useParams();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const config = reviewConfigs[projectId];
    // Reset session state when navigating between projects.
    if (!config)
        return (
            <Alert severity="info" sx={{ mt: 3 }}>
                Competition review is not configured for this project.
            </Alert>
        );
    if (!project) return <CircularProgress sx={{ m: 3 }} />;
    return <LoadReview key={projectId} config={config} groupId={project.group_id} />;
}

function LoadReview({ config, groupId }: { config: ReviewConfig; groupId: number }) {
    const { loaded, error, handleDiscoveryRetry } = useDiscoveredReview(config);
    if (!config.discoverSubmissions) return <ReviewPage config={config} groupId={groupId} />;
    if (error)
        return (
            <Alert
                severity="error"
                sx={{ mt: 3 }}
                action={<Button onClick={handleDiscoveryRetry}>Retry discovery</Button>}
            >
                {error}
            </Alert>
        );
    if (!loaded)
        return (
            <Stack direction="row" spacing={2} sx={{ py: 3 }}>
                <CircularProgress size={24} />
                <Typography role="status">
                    {config.blindReview ? 'Discovering entries…' : 'Discovering teams and methods…'}
                </Typography>
            </Stack>
        );
    if (!loaded.submissions.length)
        return (
            <Alert severity="info" sx={{ mt: 3 }}>
                No competition results found. Refresh this page after results are uploaded.
            </Alert>
        );
    return <ReviewPage config={loaded} groupId={groupId} />;
}

function ReviewPage({ config: sourceConfig, groupId }: { config: ReviewConfig; groupId: number }) {
    const session = useReviewSession(sourceConfig, groupId);
    const { config, inventory, url } = session;

    return (
        <Stack spacing={3} sx={{ py: 3, maxWidth: 1200 }}>
            <Box>
                <Typography variant="h5">{config.title}</Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                    Compare a registered result with its reference image using the assessment display settings.
                    {config.discoverSubmissions &&
                        ' Entries are discovered when this page opens. Refresh the page to see new uploads.'}
                </Typography>
            </Box>
            {config.blindReview && (
                <Typography variant="body2">
                    Use the entry code when recording your vote. Each entry keeps the same code across subjects, views,
                    and page refreshes.
                </Typography>
            )}
            <ReviewControls session={session} />
            <ReviewAssessmentImages config={config} inventory={inventory} />
            {url && (
                <Stack spacing={1}>
                    <Button href={url} target="_blank" rel="noopener noreferrer" sx={{ alignSelf: 'flex-start' }}>
                        Open desktop in a new tab
                    </Button>
                    <Box
                        component="iframe"
                        src={url}
                        title="Competition FSLeyes desktop"
                        allow="fullscreen"
                        allowFullScreen
                        sx={{ width: '100%', height: '75vh', border: '1px solid', borderColor: 'divider' }}
                    />
                </Stack>
            )}
        </Stack>
    );
}
