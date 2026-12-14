import useGetDataTypeById from '@/domains/datatype/useGetDataTypeById';
import { CircularProgress, Typography } from '@mui/material';
import DatatypeNext, { IDatatypeNext } from '@/domains/datatype/DatatypeNext';

function DatatypeFetcher({
    datatypeId,
    ...datatypeDisplayProps
}: { datatypeId: string | undefined } & Partial<IDatatypeNext>) {
    const { data, isLoading, isError } = useGetDataTypeById(datatypeId);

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
        <DatatypeNext
            name={data?.name || ''}
            useShortName={true}
            datatypeTags={data?.datatype_tags?.map((t) => (typeof t === 'string' ? t : t.datatype_tag)) || []}
            {...datatypeDisplayProps}
        />
    );
}

export default DatatypeFetcher;
