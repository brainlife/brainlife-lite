import { Box, Text } from '@chakra-ui/react';
import Markdown from '@components/Markdown/Markdown';

function DisplayReadMe({ readmeText = '' }: { readmeText: string | undefined }) {
    return (
        <Box mr={4}>
            {readmeText ? (
                <Box backgroundColor="currBgColor" p="3" borderRadius="md">
                    <Markdown markdown={readmeText} />
                </Box>
            ) : (
                <Text p="3" color="warning">
                    No readme
                </Text>
            )}
        </Box>
    );
}

export default DisplayReadMe;
