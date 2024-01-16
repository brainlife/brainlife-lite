import { Box, Button, Input, useColorMode, Text } from '@chakra-ui/react';
import DisplayDataTypes from './DisplayDataTypes';
import { useState } from 'react';
import Searchbar from './Searchbar';

let timeout: number;

function SelectDataType() {
    const [searchedText, setSearchedText] = useState('');
    // const [dataTypesSelected, setDataTypesSeleted] = useState<string[]>([]);
    const { colorMode } = useColorMode();

    const handleSearchText = (text: string) => {
        setSearchedText(text);
    };

    return (
        <Box width="100%">
            <Text mt={3}>
                Use the searchbar below to search for the data type that you want to work with. Select your data types
                and then move on to the next step.
            </Text>

            <Searchbar onSearchText={handleSearchText} />
            <DisplayDataTypes searchedText={searchedText} />
            <Box position="fixed" left={0} width="100%" px={20} backgroundColor={colorMode} bottom={0} py={2}>
                <Box display="flex" justifyContent="flex-end" alignItems="center">
                    <Text color="warning" marginRight={4} fontSize="sm">
                        Please select at least one data type to continue
                    </Text>
                    <Button isDisabled={true} size="md" variant="solid" width="200px" colorScheme="green">
                        NEXT
                    </Button>
                </Box>
            </Box>
        </Box>
    );
}

export default SelectDataType;
