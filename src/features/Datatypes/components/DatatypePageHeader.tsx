import DatatypeNext from '@/domains/datatype/DatatypeNext';
import EntityHeader from '@/ui/Layout/EntityHeader';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { Chip, Stack } from '@mui/material';
import { Calendar, Tag } from 'lucide-react';

function DatatypePageHeader({ datatype }: { datatype: IDataType }) {
    return (
        <EntityHeader
            title={
                <DatatypeNext
                    name={datatype.name || 'Untitled datatype'}
                    size="xl"
                    fullWidth={false}
                    supportsGroupAnalysis={datatype.groupAnalysis ?? false}
                    supportsValidation={!!datatype.validator}
                />
            }
            description={datatype.desc || 'No description'}
        >
            <Stack direction="row" spacing={1} sx={{ alignSelf: 'flex-start' }}>
                {datatype.create_date ? (
                    <Chip
                        size="small"
                        variant="outlined"
                        icon={<Calendar size={14} />}
                        label={`Created: ${new Date(datatype.create_date).toLocaleDateString()}`}
                        sx={{ borderRadius: '14px', py: 0.5, px: 1, height: 'auto' }}
                    />
                ) : null}
                {datatype.version ? (
                    <Chip
                        size="small"
                        variant="outlined"
                        icon={<Tag size={14} />}
                        label={`Version ${datatype.version}`}
                        sx={{ borderRadius: '14px', py: 0.5, px: 1, height: 'auto' }}
                    />
                ) : null}
            </Stack>
        </EntityHeader>
    );
}

export default DatatypePageHeader;
