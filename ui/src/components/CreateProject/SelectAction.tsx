import { Box, Button, Text, useColorMode } from '@chakra-ui/react';
import Searchbar from './Searchbar';
import SelectableActionsList from './SelectableActionsList';

function SelectAction({ onPrevious }: { onPrevious: () => void }) {
    const { colorMode } = useColorMode();
    const handleSearchText = () => {};

    const handleNext = () => {};

    const shouldDisable = true;

    return (
        <Box width="100%">
            <Searchbar placeholder="Search actions" onSearchText={handleSearchText} />

            <SelectableActionsList />

            <Box position="fixed" left={0} width="100%" px={20} backgroundColor={colorMode} bottom={0} py={2}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                        <Button width="200px" colorScheme="orange" onClick={() => onPrevious()}>
                            PREVIOUS
                        </Button>
                    </Box>
                    <Box display="flex" alignItems="center">
                        {shouldDisable ? (
                            <Text color="warning" marginRight={4} fontSize="xs">
                                Please select an action to continue
                            </Text>
                        ) : (
                            <></>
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
        </Box>
    );
}

export default SelectAction;
