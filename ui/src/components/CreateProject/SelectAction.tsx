import { Badge, Box, Button, Text, useColorMode } from '@chakra-ui/react';
import SelectableActionsList from './SelectableActionsList';
import { useState } from 'react';
import { IPipeline } from '../../hooks/useGetPipelines';

function SelectAction({ onPrevious, onNext }: { onPrevious: () => void; onNext: () => void }) {
    const { colorMode } = useColorMode();
    const [actionSelected, setActionSelected] = useState<IPipeline>();

    const handleNext = () => {
        onNext();
    };

    const handleSelectAction = (action: IPipeline | undefined) => {
        setActionSelected((prevActionSelected) => {
            if (prevActionSelected?._id === action?._id) {
                return undefined;
            } else {
                return action;
            }
        });
    };

    const shouldDisable = actionSelected === undefined;

    return (
        <Box width="100%">
            <Text color="muted" mb={8}>
                Based on your selection of data types, here are some suggested actions:
            </Text>
            <SelectableActionsList onSelectAction={handleSelectAction} selectedAction={actionSelected} />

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
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                        <Button width="200px" colorScheme="orange" onClick={() => onPrevious()}>
                            PREVIOUS
                        </Button>
                    </Box>
                    <Box display="flex" alignItems="center">
                        {shouldDisable ? (
                            <Text color="warning" marginRight={4} fontSize="xs">
                                Please select an action to continue or skip this step for now
                            </Text>
                        ) : (
                            <Text marginRight={4} fontSize="xs">
                                Selected:{' '}
                                <Badge colorScheme="primary" m={1}>
                                    {actionSelected?.name || ''}
                                </Badge>
                            </Text>
                        )}
                        <Button onClick={handleNext} size="md" variant="solid" width="200px" colorScheme="green">
                            {actionSelected ? 'NEXT' : 'SKIP'}
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default SelectAction;
