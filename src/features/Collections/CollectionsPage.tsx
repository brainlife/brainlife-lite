import AppRoutesStyles from '@/AppRoutes.styles';
import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import { Box, Heading } from '@chakra-ui/react';
import Collections from './components/Collections';

function CollectionsPage() {
    return (
        <Box display="flex" width="100%">
            <Box pt="4" margin={AppRoutesStyles.margin} w="100%">
                <BreadcrumbsChakra mb="2" breadcrumbItems={[{ name: 'Collections' }]} />
                <Heading size="md" color="primary">
                    Dataset Collections
                </Heading>
                <Collections />
            </Box>
        </Box>
    );
}

export default CollectionsPage;
