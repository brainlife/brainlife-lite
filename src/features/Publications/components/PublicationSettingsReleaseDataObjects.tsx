import DatatypeNext from '@/domains/datatype/DatatypeNext';
import { IPublicationRelease } from '@/domains/publication/Publication.model';
import { Button, Stack } from '@mui/material';
import { Plus } from 'lucide-react';

function PublicationSettingsReleaseDataObjects({
    dataObjects,
}: {
    _id: string;
    dataObjects: IPublicationRelease['sets'];
}) {
    return (
        <Stack spacing={1}>
            <Button
                variant="contained"
                size="small"
                color="secondary"
                disableElevation
                startIcon={<Plus size={16} />}
                sx={{ alignSelf: 'flex-start' }}
            >
                Data Object
            </Button>
            {(dataObjects || []).map((dataObject) => (
                <DatatypeNext
                    key={dataObject._id}
                    supportsGroupAnalysis={dataObject?.datatype?.groupAnalysis || false}
                    name={dataObject?.datatype?.name || ''}
                    datatypeTags={dataObject?.datatype_tags || []}
                    annotations={[]}
                />
            ))}
        </Stack>
    );
}

export default PublicationSettingsReleaseDataObjects;
