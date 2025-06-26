import { getAuth, redirectToBrainlifeLogin } from '@/Auth';
import useGetLoggedInUser from '@/hooks/useGetLoggedInUser';
import { AddIcon } from '@chakra-ui/icons';
import { LogIn, LogOut, X } from 'lucide-react';
import SidebarListButton from './SidebarListButton';
import SidebarListItem from './SidebarListItem';
import SidebarListItemPopupMenu from './SidebarListItemPopupMenu';
import { Skeleton, Box, Avatar } from '@mui/material';

function SidebarFooter({ expanded }: { expanded: boolean }) {
    const { isAuthenticated } = getAuth();
    const { data, isLoading, isError } = useGetLoggedInUser();

    const handleLogout = () => {
        localStorage.removeItem('jwt');
        window.location.reload();
    };

    const handleLogin = () => {
        redirectToBrainlifeLogin();
    };

    if (isLoading) {
        return (
            <Box style={{ width: '100%' }}>
                <Skeleton variant="rectangular" height={40} width="100%" sx={{ width: '100% !important' }} />
            </Box>
        );
    }

    if (isError) {
        return (
            <Box style={{ width: '100%' }}>
                <SidebarListButton
                    expanded={expanded}
                    name="Error getting user"
                    sx={{ color: 'error.light', textWrap: 'nowrap' }}
                    icon={<X />}
                    onClick={handleLogin}
                />
            </Box>
        );
    }

    return (
        <Box sx={{ color: 'grey.200' }} style={{ width: '100%' }}>
            <SidebarListItem
                path="/projects/new"
                description=""
                matchPath=""
                isVisible={true}
                name="New project"
                icon={<AddIcon />}
                expanded={expanded}
            />
            {isAuthenticated ? (
                <SidebarListItemPopupMenu
                    name={data?.fullname || ''}
                    expanded={expanded}
                    children={[
                        {
                            onClick: handleLogout,
                            name: 'Logout',
                            icon: <LogOut />,
                        },
                    ]}
                    icon={<Avatar sx={{ width: '25px', height: '25px' }} src={data?.sub?.toString()} />}
                />
            ) : (
                <SidebarListButton expanded={expanded} name="Login" icon={<LogIn />} onClick={handleLogin} />
            )}
        </Box>
    );
}

export default SidebarFooter;
