import useGetLoggedInUser from '@/hooks/useGetLoggedInUser';
import { Avatar, Box, Skeleton, Text } from '@chakra-ui/react';
import SidebarListItem from './SidebarListItem';
import { AddIcon } from '@chakra-ui/icons';
import SidebarListItemPopupMenu from './SidebarListItemPopupMenu';
import { LogOut } from 'lucide-react';

function SidebarFooter() {
    const { data, isLoading, isError } = useGetLoggedInUser();

    const handleLogout = () => {
        window.location.href = `${import.meta.env.VITE_AUTH_URL_LOGOUT}`;
    };

    if (isLoading) {
        return <Skeleton py="2" h="40px" w="100%" mx="4" />;
    }

    if (isError) {
        return (
            <Text py="2" color="error" mx="4" fontSize="xs">
                Could not load user profile
            </Text>
        );
    }

    return (
        <Box color="gray.200" w="100%" px="4" py="2">
            <SidebarListItem
                path="/projects/new"
                description=""
                matchPath=""
                isVisible={true}
                children={[]}
                name="New project"
                icon={<AddIcon />}
                buttonProps={{
                    bgColor: 'primary.600',
                    _hover: { bgColor: 'primary.500' },
                }}
            />
            <SidebarListItemPopupMenu
                name={data?.fullname || ''}
                children={[
                    {
                        path: handleLogout,
                        name: 'Logout',
                        icon: <LogOut />,
                    },
                ]}
                icon={<Avatar w="25px" h="25px" src={data?.sub?.toString()} />}
            />
        </Box>
    );
}

export default SidebarFooter;
