import { Box, Td, Text } from '@chakra-ui/react';

function EditProjectPermissionsUsersCellMaybeAllowed({ text }: { text?: string }) {
    return (
        <Td maxW="150px" bgColor="yellow.50">
            <Box display="flex" justifyContent="center" alignItems="center">
                {text && (
                    <Text fontSize="xs" ml="3" color="muted" whiteSpace="wrap">
                        {text}
                    </Text>
                )}
            </Box>
        </Td>
    );
}

export default EditProjectPermissionsUsersCellMaybeAllowed;
