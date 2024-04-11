import { Box, Heading } from '@chakra-ui/react';

function ErrorPage() {
    return (
        <Box color="primary" height={300} display="flex" alignItems="center" justifyContent="center">
            <Heading>404: Not found</Heading>
        </Box>
    );
}

export default ErrorPage;
