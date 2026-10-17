import Page from '@/components/Layout/Page';
import { Box, Typography } from '@mui/material';

function ErrorPageNotFound() {
    return (
        <Page>
            <Box color="primary.main" height={300} display="flex" alignItems="center" justifyContent="center">
                <Typography variant="h2">404: Not found</Typography>
            </Box>
        </Page>
    );
}

export default ErrorPageNotFound;
