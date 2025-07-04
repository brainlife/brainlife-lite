import { Box, Text } from '@chakra-ui/react';
import { IPublicationReleaseSet } from '@models/Publication.model';
import DatatypeChakra from '@/components/DatatypeChakra';
import prettyBytes from 'pretty-bytes';
import { useMemo } from 'react';

function ProjectPublicationReleaseSetListItem({ _id, datatype, datatype_tags, size, count }: IPublicationReleaseSet) {
    const prettyFileSize = useMemo(() => {
        const prettyByteResult = prettyBytes(size || 0);
        return `${prettyByteResult}`;
    }, [size]);

    return (
        <Box whiteSpace="break-spaces" key={_id} display="flex" alignItems="center">
            <DatatypeChakra
                supportsJupyterNotebook={datatype?.groupAnalysis || false}
                name={datatype?.name || ''}
                datatypeTags={datatype_tags || []}
            />
            <Box ml="2">
                <Text fontSize="small">
                    ({count || 0} objects | {prettyFileSize})
                </Text>
            </Box>
        </Box>
    );
}

export default ProjectPublicationReleaseSetListItem;
