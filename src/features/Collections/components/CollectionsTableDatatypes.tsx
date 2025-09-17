import Datatype from '@/components/Datatype';
import useGetDatatypesMap from '@/hooks/useGetDatatypesMap';
import { IDataType } from '@/models/App.model';
import { ICollection } from '@/models/Collection.model';
import { Box, Typography } from '@mui/material';
import { CellContext } from '@tanstack/react-table';

export function CollectionsTableDatatypes({ getValue }: CellContext<ICollection, { [datatypeId: string]: number }>) {
    const { data: datatypesMap } = useGetDatatypesMap();
    const datatypeIdsList = getValue();
    return (
        <Box>
            {Object.entries(datatypeIdsList).map(([datatypeId]) => {
                let datatype: IDataType | string = datatypeId;
                if (datatypesMap && datatypesMap?.has(datatypeId)) {
                    datatype = datatypesMap?.get(datatypeId) as IDataType;
                }

                if (typeof datatype === 'string') return <Typography variant="body2">{datatype}</Typography>;

                return (
                    <Box key={datatypeId}>
                        <Datatype
                            name={datatype.name || ''}
                            datatypeTags={[]}
                            useShortName
                            annotations={[]}
                            supportsGroupAnalysis={datatype.groupAnalysis || false}
                            supportsValidation={!!datatype.validator || false}
                            displayMode="single-line-all"
                        />
                    </Box>
                );
            })}
        </Box>
    );
}
