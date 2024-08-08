import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import Sidebar from '@/components/Sidebar/Sidebar';
import { Box, Heading } from '@chakra-ui/react';
import Apps from './components/Apps';

function AppsPage() {
    return (
        <Box display="flex">
            <Sidebar />
            <Box pt="4" margin={AppRoutesStyles.margin}>
                <Breadcrumbs mb="2" breadcrumbItems={[{ name: 'Apps', isActive: true }]} />
                <Heading size="md" color="primary">
                    Home of the future Apps Page
                </Heading>

                <Apps />
            </Box>
        </Box>
    );
}

export default AppsPage;
