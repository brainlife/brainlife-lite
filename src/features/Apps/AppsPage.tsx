import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import Sidebar from '@/components/Sidebar/Sidebar';
import { Box, Heading, Text } from '@chakra-ui/react';
import Apps from './components/Apps';

function AppsPage() {
    return (
        <Box display="flex">
            <Sidebar />
            <Box pt="4" margin={AppRoutesStyles.margin} w="100%">
                <Breadcrumbs mb="2" breadcrumbItems={[{ name: 'Apps', isActive: true }]} />
                <Heading size="md" color="primary">
                    Apps Page
                </Heading>
                <Text color="muted">
                    Apps process data, taking in specific datatypes as input and outputting resulting datatypes.
                </Text>

                <Box>
                    <Apps />
                </Box>
            </Box>
        </Box>
    );
}

export default AppsPage;
