import { Box, Td, Text } from '@chakra-ui/react';
import { XIcon } from 'lucide-react';

function EditProjectPermissionsUsersCellNotAllowed({ text }: { text?: string }) {
    return (
        <Td bgColor="red.50">
            <Box display="flex" justifyContent="center">
                <XIcon color="salmon" />
                {text && (
                    <Text fontSize="xs" ml="3" color="muted" whiteSpace="wrap">
                        {text}
                    </Text>
                )}
            </Box>
        </Td>
    );
}

export default EditProjectPermissionsUsersCellNotAllowed;
