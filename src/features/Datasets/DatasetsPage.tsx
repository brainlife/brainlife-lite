import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import Sidebar from '@/components/Sidebar/Sidebar';
import { Box, Heading } from '@chakra-ui/react';

function DatasetsPage() {
    return (
        <Box display="flex">
            <Sidebar />
            <Box pt="4" margin={AppRoutesStyles.margin}>
                <Breadcrumbs mb="2" breadcrumbItems={[{ name: 'Datasets', isActive: true }]} />
                <Heading size="md" color="primary">
                    Home of the future Datasets Page
                </Heading>
            </Box>
        </Box>
    );
}

export default DatasetsPage;
