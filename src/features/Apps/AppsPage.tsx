import AppRoutesStyles from '@/AppRoutes.styles';
import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import { Box, Heading, Text } from '@chakra-ui/react';
import Apps from './components/Apps';

function AppsPage() {
    return (
        <Box display="flex" width="100%">
            <Box pt="4" margin={AppRoutesStyles.margin} w="100%">
                <BreadcrumbsChakra mb="2" breadcrumbItems={[{ name: 'Apps' }]} />
                <Heading size="md" color="primary">
                    Apps Page
                </Heading>
                <Text color="muted">
                    Apps process data, taking in specific datatypes as input and outputting resulting datatypes.
                </Text>

                <Apps />
            </Box>
        </Box>
    );
}

export default AppsPage;
