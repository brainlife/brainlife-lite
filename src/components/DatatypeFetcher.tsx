import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { Box, CircularProgress, Typography } from '@mui/material';
import Datatype, { IDisplayDatatype } from './Datatype';
import { useMemo } from 'react';

function DatatypeFetcher({
    datatypeId,
    ...datatypeDisplayProps
}: { datatypeId: string | undefined } & Partial<IDisplayDatatype>) {
    const { data, isLoading, isError } = useGetDataTypeById(datatypeId);
    const datatypeTags = useMemo(() => {
        return (data?.datatype_tags || []).map((datatypeTag) => {
            if (typeof datatypeTag === 'string') {
                return datatypeTag;
            } else {
                return datatypeTag.datatype_tag;
            }
        });
    }, [data?.datatype_tags]);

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
            name={data?.name || ''}
            useShortName={true}
            datatypeTags={datatypeTags}
            displayMode="single-line-ellipses"
            annotations={[]}
            {...datatypeDisplayProps}
        />
    );
}

export default DatatypeFetcher;
