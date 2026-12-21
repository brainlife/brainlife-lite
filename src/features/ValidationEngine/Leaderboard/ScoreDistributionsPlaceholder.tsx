import { Alert, Button, Skeleton, Typography } from '@mui/material';

export default function ScoreDistributionsPlaceholder({
    hasTeams,
    isError,
    onRetry,
}: {
    hasTeams: boolean;
    isError: boolean;
    onRetry: () => void;
}) {
    if (!hasTeams)
        return (
            <Typography variant="body2" color="text.secondary" py={4}>
                No eligible teams match these filters.
            </Typography>
        );
    if (isError)
        return (
            <Alert
                severity="info"
                sx={{ my: 2 }}
                action={
                    <Button size="small" onClick={onRetry}>
                        Retry
                    </Button>
                }
            >
                Per-image scores are unavailable. This view requires the warehouse distributions API. The leaderboard
                and history remain available.
            </Alert>
        );
    return <Skeleton variant="rectangular" height={300} sx={{ my: 2 }} />;
}
