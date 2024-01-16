import { Box, Checkbox, Heading, Text } from '@chakra-ui/react';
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
        <Box
            onClick={() => onSelected(datatype)}
            _hover={{ backgroundColor: 'hover', borderRadius: 'sm', transition: 'all 0.2s', cursor: 'pointer' }}
            transition={'all 0.2s'}
            height="100%"
            display="flex"
            alignItems="center"
            className={isSelected ? 'selected' : ''}
            padding={4}
            mb={1}
            justifyContent="space-between"
        >
            <Box display="flex">
                <Box display="flex" mr={3}>
                    <Checkbox
                        onChange={() => onSelected(datatype)}
                        isChecked={isSelected}
                        borderColor={'primary'}
                        color="secondary"
                    />
                </Box>
                <Box>
                    <Heading color="primary" size="sm">
                        {datatype.name}
                    </Heading>
                    <Text noOfLines={1} color="muted">
                        {datatype.desc || ''}
                    </Text>
                </Box>
            </Box>
            {isPopular && (
                <Text fontSize="xs" transform={'rotate(90deg)'} color="secondary">
                    POPULAR
                </Text>
            )}
        </Box>
    );
}

export default SelectableDataType;
