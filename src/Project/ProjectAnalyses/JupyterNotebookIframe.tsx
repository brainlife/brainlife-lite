import { Box, Spinner, Text } from '@chakra-ui/react';
import { useEffect } from 'react';

function JupyterNotebookIframe({ srcURL, isError }: { srcURL?: string; isLoading?: boolean; isError?: boolean }) {
    if (isError) {
        return <Text color="error">There was an error</Text>;
    }

    return (
        <Box width="100%" height="100%">
            <Box
                w="200px"
                position="absolute"
                left="50%"
                transform="translate(-50%, -50%)"
                top="50%"
                zIndex={-1}
                textAlign="center"
            >
                <Spinner width="100px" height="100px" color="#f47821" thickness="4px" speed="0.6s" />
                <Text color="#767677">Loading jupyter notebook. Please wait a moment...</Text>
            </Box>
            <iframe
                style={{
                    border: '1px solid gray',
                    borderRadius: '4px',
                    zIndex: 999,
                }}
                width="100%"
                height="100%"
                src={srcURL}
            />
        </Box>
    );
}

export default JupyterNotebookIframe;
