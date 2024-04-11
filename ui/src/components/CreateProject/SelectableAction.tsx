import { Badge, Box, Checkbox, Heading, Text } from '@chakra-ui/react';
import { IPipeline } from '../../hooks/useGetPipelines';

function SelectableAction({
    action,
    isSelected,
    onSelected,
}: {
    action: IPipeline;
    onSelected: (action: IPipeline) => void;
    isSelected: boolean;
}) {
    const isPopular = action._id === 'eorigno43in3goin';

    return (
        <Box w="100%" h="100%">
            <Checkbox
                className={isSelected ? 'selected' : ''}
                isChecked={isSelected}
                onChange={() => {
                    onSelected(action);
                }}
                transition="all 0.2s"
                padding={4}
                display="flex"
                mb={1}
                _hover={{ backgroundColor: 'hover', borderRadius: 'sm', transition: 'all 0.2s', cursor: 'pointer' }}
            >
                <Box>
                    {isPopular && (
                        <Badge colorScheme="secondary" fontSize="xs">
                            POPULAR
                        </Badge>
                    )}
                    <Heading color="primary" size="sm">
                        {action.name}
                    </Heading>
                    <Text noOfLines={1} color="muted">
                        {action.description || ''}
                    </Text>
                    <Text>
                        {action.apps.map((app) => (
                            <Badge key={app._id} color="muted" size="sm" variant="outline" mr={1}>
                                {app.name}
                            </Badge>
                        ))}
                    </Text>
                </Box>
            </Checkbox>
        </Box>
    );
}

export default SelectableAction;
