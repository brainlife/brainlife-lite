import { Box, Td, Text } from '@chakra-ui/react';

function EditProjectPermissionsUsersCellMaybeAllowed({ text }: { text?: string }) {
    return (
        <Td border="1px solid" borderColor="gray.200" bgColor="yellow.50" p="0">
            <Box display="flex" justifyContent="center" alignItems="center">
                {text && (
                    <Text lineHeight="normal" fontSize="10px" ml="2" color="muted" whiteSpace="wrap">
                        {text}
                    </Text>
                )}
            </Box>
        </Td>
    );
}

export default EditProjectPermissionsUsersCellMaybeAllowed;
