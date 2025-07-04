import DatatypeChakra from '@/components/DatatypeChakra';
import { IDataType } from '@/models/App.model';
import { ICollection } from '@/models/Collection.model';
import { Box, Heading, Text } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function CollectionsTableDatatypesCell({
    getValue,
    table,
}: CellContext<ICollection, { [datatypeId: string]: number }>) {
    const datatypesMap = table.options.meta?.datatypesMap;
    const datatypeIdsList = getValue();
    return (
        <Box my="1">
            {Object.entries(datatypeIdsList).map(([datatypeId, value]) => {
                let datatype: IDataType | string = datatypeId;
                if (datatypesMap && datatypesMap.has(datatypeId)) {
                    datatype = datatypesMap!.get(datatypeId) as IDataType;
                }

                if (typeof datatype === 'string') return <Text>{datatype}</Text>;

                return (
                    <Box key={datatypeId} display="flex" alignItems="center">
                        <Text color="muted" mr="2">
                            {value}
                        </Text>
                        <DatatypeChakra
                            name={datatype.name || ''}
                            datatypeTags={[]}
                            supportsJupyterNotebook={datatype.groupAnalysis || false}
                            validator={!!datatype.validator || false}
                        />
                    </Box>
                );
            })}
        </Box>
    );
}

export function CollectionsTableDatatypesHeader() {
    return <Heading size="sm">Datatypes</Heading>;
}
