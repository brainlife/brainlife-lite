import { Box } from '@chakra-ui/react';
import SelectableDataType from './SelectableDataType';
import { useMemo } from 'react';
import useGetDataTypes, { IDataType } from '../../hooks/useGetDataTypes';

function SelectableDataTypesList({
    searchedText,
    selectedDataTypes,
    onDataTypeSelected,
}: {
    searchedText: string;
    selectedDataTypes: IDataType[];
    onDataTypeSelected: (dataType: IDataType) => void;
}) {
    const { datatypes } = useGetDataTypes();

    const filteredSearch = useMemo(() => {
        if (searchedText === '') {
            return datatypes;
        } else {
            return datatypes.filter((x) => x.name.toLocaleLowerCase().includes(searchedText.toLocaleLowerCase()));
        }
    }, [datatypes, searchedText]);

    const selectedDataTypesSet = useMemo(() => {
        return selectedDataTypes.reduce((acc, curr) => {
            acc.add(curr._id);
            return acc;
        }, new Set<string>());
    }, [selectedDataTypes]);

    if (filteredSearch.length === 0) {
        return (
            <Box color="warning" mb={20}>
                No data types found
            </Box>
        );
    }

    return (
        <Box mb={20}>
            {filteredSearch.map((mockDataType) => (
                <SelectableDataType
                    key={mockDataType._id}
                    datatype={mockDataType}
                    onSelected={onDataTypeSelected}
                    isSelected={selectedDataTypesSet.has(mockDataType._id)}
                />
            ))}
        </Box>
    );
}

export default SelectableDataTypesList;
