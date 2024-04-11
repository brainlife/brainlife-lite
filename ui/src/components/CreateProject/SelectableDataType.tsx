import { Badge, Box, Checkbox, Heading, Text } from '@chakra-ui/react';
import './SelectableDataType.css';
import { IDataType } from '../../hooks/useGetDataTypes';

function SelectableDataType({
    datatype,
    isSelected,
    onSelected,
}: {
    datatype: IDataType;
    isSelected: boolean;
    onSelected: (dataType: IDataType) => void;
}) {
    const isPopular = false;

    return (
        <Box w="100%" h="100%">
            <Checkbox
                className={isSelected ? 'selected' : ''}
                isChecked={isSelected}
                onChange={() => {
                    onSelected(datatype);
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
                        {datatype.name}
                    </Heading>
                    <Text noOfLines={1} color="muted">
                        {datatype.desc || ''}
                    </Text>
                </Box>
            </Checkbox>
        </Box>
    );
}

export default SelectableDataType;
