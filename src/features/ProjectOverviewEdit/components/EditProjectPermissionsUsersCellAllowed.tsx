import { Td, Box, Text } from '@chakra-ui/react';
import { CheckIcon } from 'lucide-react';

function EditProjectPermissionsUsersCellAllowed({ text }: { text?: string }) {
    return (
        <Td border="1px solid" borderColor="gray.200" bgColor="green.50" p="0">
            <Box display="flex" justifyContent="center" alignItems="center">
                <CheckIcon color="green" />
                {text && (
                    <Text fontSize="xs" ml="2" color="muted" whiteSpace="wrap">
                        {text}
                    </Text>
                )}
            </Box>
        </Td>
    );
}

export default EditProjectPermissionsUsersCellAllowed;
