import { Badge, Box, Button, Text, useColorMode } from '@chakra-ui/react';
import { useState } from 'react';
import { IDataType } from '../../hooks/useGetDataTypes';
import Searchbar from './Searchbar';
import SelectableDataTypesList from './SelectableDataTypesList';

function SelectDataTypes({
    onNext,
    selectedDatatypes,
}: {
    selectedDatatypes: IDataType[];
    onNext: (selectedDatatypes: IDataType[]) => void;
}) {
    const [searchedText, setSearchedText] = useState('');
    const [dataTypesSelected, setDataTypesSelected] = useState<IDataType[]>(selectedDatatypes);
    const { colorMode } = useColorMode();

    const handleSearchText = (text: string) => {
        setSearchedText(text);
    };

    const handleDataTypesSelected = (datatype: IDataType) => {
        setDataTypesSelected((dataTypesSelected) => {
            if (dataTypesSelected.some((x) => x._id === datatype._id)) {
                return dataTypesSelected.filter((x) => x._id !== datatype._id);
            } else {
                return [...dataTypesSelected, datatype];
            }
        });
    };

    const handleNext = () => {
        onNext(dataTypesSelected);
    };

    const shouldDisable = dataTypesSelected.length === 0;

    return (
        <Box width="100%">
            <Text color="muted">
                Use the searchbar below to search for the data type that you want to work with. Select your data types
                and then move on to the next step.
            </Text>

            <Searchbar placeholder="Search for data type" onSearchText={handleSearchText} />
            <SelectableDataTypesList
                onDataTypeSelected={handleDataTypesSelected}
                selectedDataTypes={dataTypesSelected}
                searchedText={searchedText}
            />
            <Box
                position="fixed"
                left={0}
                width="100%"
                backgroundColor={colorMode}
                bottom={0}
                padding={{
                    base: '0.5rem 2rem',
                    md: '0.5rem 6rem',
                    lg: '0.5rem 8rem',
                    xl: '0.5rem 10rem',
                }}
            >
                <Box display="flex" justifyContent="flex-end" alignItems="center">
                    {shouldDisable ? (
                        <Text color="warning" marginRight={4} fontSize="xs">
                            Please select at least one data type to continue
                        </Text>
                    ) : (
                        <Text marginRight={4} fontSize="xs">
                            Selected:
                            {dataTypesSelected.map((x) => (
                                <Badge key={x._id} colorScheme="primary" m={1}>
                                    {x.name}
                                </Badge>
                            ))}
                        </Text>
                    )}
                    <Button
                        onClick={handleNext}
                        isDisabled={shouldDisable}
                        size="md"
                        variant="solid"
                        width="200px"
                        colorScheme="green"
                    >
                        NEXT
                    </Button>
                </Box>
            </Box>
        </Box>
    );
}

export default SelectDataTypes;
