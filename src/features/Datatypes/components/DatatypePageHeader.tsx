import DatatypeNext from '@/components/DatatypeNext';
import EntityHeader from '@/components/Layout/EntityHeader';
import { IDataType } from '@/models/App.model';
import { Chip } from '@mui/material';
import { Calendar } from 'lucide-react';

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
            {datatype.create_date ? (
                <Chip
                    size="small"
                    variant="outlined"
                    icon={<Calendar size={14} />}
                    label={`Created: ${new Date(datatype.create_date).toLocaleDateString()}`}
                    sx={{ borderRadius: '14px', py: 0.5, px: 1, height: 'auto', alignSelf: 'flex-start' }}
                />
            ) : null}
        </EntityHeader>
    );
}

export default DatatypePageHeader;
