import { Box, Heading } from '@chakra-ui/react';
import { SIDEBAR_GENERAL_ITEMS } from './Sidebar.types';
import SidebarListItem from './SidebarListItem';

function SidebarGeneral() {
    return (
        <Box color="gray.200" w="100%" px="4" py="2">
            <Heading size="sm" px="4" color="gray.400" mb="2">
                GENERAL
            </Heading>
            {SIDEBAR_GENERAL_ITEMS.map((item) => {
                return <SidebarListItem key={item.name} isVisible={true} {...item} />;
            })}
        </Box>
    );
}

export default SidebarGeneral;
