import { Box, Typography } from '@mui/material';
import { IPublicationReleaseSet } from '@/domains/publication/Publication.model';
import Datatype from '@/domains/datatype/Datatype';
import prettyBytes from 'pretty-bytes';
import { useMemo } from 'react';

function PublicationPageReleaseSetListItem({ _id, datatype, datatype_tags, size, count }: IPublicationReleaseSet) {
    const prettyFileSize = useMemo(() => {
        const prettyByteResult = prettyBytes(size || 0);
        return `${prettyByteResult}`;
    }, [size]);

    return (
        <Box key={_id} sx={{ display: 'flex', alignItems: 'center', whiteSpace: 'pre-wrap', py: 0.5 }}>
            <Datatype
                supportsGroupAnalysis={datatype?.groupAnalysis || false}
                name={datatype?.name || ''}
                datatypeTags={datatype_tags || []}
                annotations={[]}
                displayMode="single-line-all"
            />
            <Box sx={{ ml: 1 }}>
                <Typography variant="caption" color="text.secondary">
                    ({count || 0} objects | {prettyFileSize})
                </Typography>
            </Box>
        </Box>
    );
}

export default PublicationPageReleaseSetListItem;
