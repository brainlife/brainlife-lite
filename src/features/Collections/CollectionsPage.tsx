import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import Sidebar from '@/components/Sidebar/Sidebar';
import { Box, Heading } from '@chakra-ui/react';
import Collections from './components/Collections';

function CollectionsPage() {
    return (
        <Box display="flex">
            <Sidebar />
            <Box pt="4" margin={AppRoutesStyles.margin} w="100%">
                <Breadcrumbs mb="2" breadcrumbItems={[{ name: 'Collections' }]} />
                <Heading size="md" color="primary">
                    Dataset Collections
                </Heading>
                <Collections />
            </Box>
        </Box>
    );
}

export default CollectionsPage;
