import { Alert, Button, Stack } from '@mui/material';
import { PublicDatasetSource, SOURCE_LABELS } from '../hooks/useGetPublicDatasets';

type PublicDatasetsAggregateAlertsProps = {
    isError: boolean;
    hasPartialError: boolean;
    isFetching: boolean;
    failedSources: PublicDatasetSource[];
    datatypeFailures: PublicDatasetSource[];
    onRetry: () => void;
};

function PublicDatasetsAggregateAlerts({
    isError,
    hasPartialError,
    isFetching,
    failedSources,
    datatypeFailures,
    onRetry,
}: PublicDatasetsAggregateAlertsProps) {
    const retryButton = (
        <Button color="inherit" size="small" disabled={isFetching} onClick={onRetry}>
            Retry
        </Button>
    );

    return (
        <Stack spacing={2}>
            {(isError || hasPartialError) && (
                <Alert severity={isError ? 'error' : 'warning'} action={retryButton}>
                    {failedSources.map((source) => SOURCE_LABELS[source]).join(', ')} could not be loaded.
                    {!isError && ' Available results are shown below.'}
                </Alert>
            )}
            {datatypeFailures.length > 0 && (
                <Alert severity="warning" action={retryButton}>
                    Datatype information for {datatypeFailures.map((source) => SOURCE_LABELS[source]).join(', ')} could
                    not be loaded. Dataset listings are available; datatype labels may be incomplete.
                </Alert>
            )}
        </Stack>
    );
}

export default PublicDatasetsAggregateAlerts;
