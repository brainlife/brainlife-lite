import Datatype from '@/domains/datatype/Datatype';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { IDataType } from '@/domains/app/App.model';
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
