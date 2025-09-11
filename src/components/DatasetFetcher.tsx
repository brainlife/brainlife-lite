import { datasetQueries } from '@/hooks/datasetQueries';
import { CircularProgress, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import Datatype, { IDisplayDatatype } from './Datatype';

function DatasetFetcher({
    datasetId,
    ...datatypeDisplayProps
}: { datasetId: string | undefined } & Partial<IDisplayDatatype>) {
    const { data, isLoading, isError } = useQuery(datasetQueries.detail(datasetId));

    if (isLoading) {
        return <CircularProgress size={18} />;
    }

    if (isError) {
        return (
            <Typography color="error" variant="body2">
                Error loading datatype
            </Typography>
        );
    }

    return (
        <Datatype
            name={data?.datatype?.name || ''}
            useShortName={true}
            datatypeTags={data?.datatype_tags || []}
            displayMode="single-line-ellipses"
            annotations={[]}
            {...datatypeDisplayProps}
        />
    );
}

export default DatasetFetcher;
