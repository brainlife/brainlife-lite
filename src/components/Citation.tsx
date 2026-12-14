import { citationQueries } from '@/domains/citation/citationQueries';
import SafeRenderHTML from '@/ui/SafeRenderHTML';
import { Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';

function Citation({ doi }: { doi: string | undefined }) {
    const { data, isLoading, isError } = useQuery(citationQueries.byDoi(doi, 'text/x-bibliography; style=harvard3'));

    if (isLoading) {
        return <Skeleton height="20px" sx={{ mt: 1 }} />;
    }

    if (isError) {
        return <Typography color="error">Could not load citation</Typography>;
    }

    return <SafeRenderHTML dirtyHTML={data} />;
}

export default Citation;
