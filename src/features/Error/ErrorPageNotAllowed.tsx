import { Box, Heading } from '@chakra-ui/react';
import AppRoutesStyles from '@/AppRoutes.styles';

function ErrorPageNotAllowed() {
    return (
        <Box
            margin={AppRoutesStyles.margin}
            color="primary"
            height={300}
            display="flex"
            alignItems="center"
            justifyContent="center"
        >
            <Heading>401: Forbidden</Heading>
        </Box>
    );
}

export default ErrorPageNotAllowed;
