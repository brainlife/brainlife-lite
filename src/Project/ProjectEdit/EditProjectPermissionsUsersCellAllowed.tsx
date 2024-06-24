import { Td, Box, Text } from '@chakra-ui/react';
import { CheckIcon } from 'lucide-react';

function EditProjectPermissionsUsersCellAllowed({ text }: { text?: string }) {
    return (
        <Td maxW="150px" bgColor="green.50">
            <Box display="flex" justifyContent="center" alignItems="center">
                <CheckIcon color="green" />
                {text && (
                    <Text fontSize="xs" ml="3" color="muted" whiteSpace="wrap">
                        {text}
                    </Text>
                )}
            </Box>
        </Td>
    );
}

export default EditProjectPermissionsUsersCellAllowed;
