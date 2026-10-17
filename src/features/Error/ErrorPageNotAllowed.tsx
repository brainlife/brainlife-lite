import Page from '@/components/Layout/Page';
import { Box, Typography } from '@mui/material';

function ErrorPageNotAllowed() {
    return (
        <Page>
            <Box color="primary.main" height={300} display="flex" alignItems="center" justifyContent="center">
                <Typography variant="h2">401: Forbidden</Typography>
            </Box>
        </Page>
    );
}

export default ErrorPageNotAllowed;
