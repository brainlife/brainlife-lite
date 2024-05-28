import { Box, Heading } from '@chakra-ui/react';
import AppRoutesStyles from '../AppRoutes.styles';

function ErrorPage() {
    return (
        <Box
            margin={AppRoutesStyles.margin}
            color="primary"
            height={300}
            display="flex"
            alignItems="center"
            justifyContent="center"
        >
            <Heading>404: Not found</Heading>
        </Box>
    );
}

export default ErrorPage;
