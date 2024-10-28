import { Box, Td, Text } from '@chakra-ui/react';
import { XIcon } from 'lucide-react';

function EditProjectPermissionsUsersCellNotAllowed({ text }: { text?: string }) {
    return (
        <Td border="1px solid" borderColor="gray.200" bgColor="red.50" p="0">
            <Box display="flex" justifyContent="center" alignItems="center">
                <XIcon color="salmon" />
                {text && (
                    <Text fontSize="xs" ml="2" color="muted" whiteSpace="wrap">
                        {text}
                    </Text>
                )}
            </Box>
        </Td>
    );
}

export default EditProjectPermissionsUsersCellNotAllowed;
