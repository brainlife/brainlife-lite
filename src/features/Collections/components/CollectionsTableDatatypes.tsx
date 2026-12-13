import DatatypeNext from '@/domains/datatype/DatatypeNext';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { ICollection } from '@/domains/collection/Collection.model';
import { Box, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { CellContext } from '@tanstack/react-table';

export function CollectionsTableDatatypes({ getValue }: CellContext<ICollection, { [datatypeId: string]: number }>) {
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const datatypeIdsList = getValue();
    return (
        <Box>
            {Object.entries(datatypeIdsList).map(([datatypeId]) => {
                let datatype: IDataType | string = datatypeId;
                if (datatypesMap && datatypesMap.has(datatypeId)) {
                    datatype = datatypesMap.get(datatypeId)?.datatype ?? datatypeId;
                }

                if (typeof datatype === 'string')
                    return (
                        <Typography key={datatypeId} variant="body2">
                            {datatype}
                        </Typography>
                    );

                return (
                    <Box key={datatypeId}>
                        <DatatypeNext
                            name={datatype.name || ''}
                            useShortName
                            supportsGroupAnalysis={datatype.groupAnalysis || false}
                            supportsValidation={!!datatype.validator || false}
                        />
                    </Box>
                );
            })}
        </Box>
    );
}
