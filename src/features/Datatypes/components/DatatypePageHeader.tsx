import Datatype from '@/components/Datatype';
import ExpandableText from '@/components/ExpandableText';
import { IDataType } from '@/models/App.model';
import { Box } from '@mui/material';

function DatatypePageHeader({ datatype }: { datatype: IDataType }) {
    return (
        <Box>
            <Datatype
                name={datatype.name || 'Untitled datatype'}
                useShortName
                displayMode="single-line-all"
                datatypeTags={[]}
                annotations={[]}
                size="xl"
                supportsGroupAnalysis={datatype.groupAnalysis ?? false}
                supportsValidation={!!datatype.validator}
            />
            <ExpandableText variant="body2" color="text.secondary" sx={{ display: 'block' }}>
                {datatype.desc || 'No description'}
            </ExpandableText>
        </Box>
    );
}

export default DatatypePageHeader;
