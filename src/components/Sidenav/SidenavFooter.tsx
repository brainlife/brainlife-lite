import { useAuth, redirectToBrainlifeLogin } from '@/contexts/AuthContext';
import { AddIcon } from '@chakra-ui/icons';
import { Avatar, Box, Divider, Skeleton, Typography } from '@mui/material';
import { LogIn, LogOut, X } from 'lucide-react';
import SidenavListButton from './SidenavListButton';
import SidenavListItemPopupMenu from './SidenavListItemPopupMenu';
import NewProjectModal from '../NewProjectModal';
import { useState } from 'react';
import useGetUserById from '@/hooks/useGetUserById';
import logo from '@/assets/logo.svg';
import aws from '@/assets/aws.png';
import { SIDEBAR_WIDTH } from '@/App';

function SidenavFooter({ expanded }: { expanded: boolean }) {
    const { auth } = useAuth();
    const { data, isLoading, isError } = useGetUserById(auth.payload?.sub?.toString());
    const [isOpen, setIsOpen] = useState(false);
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
                <SidenavListButton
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
            <NewProjectModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
            <SidenavListButton
                expanded={expanded}
                name="New project"
                icon={<AddIcon />}
                onClick={() => {
                    setIsOpen(true);
                }}
            />
            {auth.payload.sub ? (
                <SidenavListItemPopupMenu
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
                <SidenavListButton expanded={expanded} name="Login" icon={<LogIn />} onClick={handleLogin} />
            )}
            {expanded && (
                <Box p={2} sx={{ width: `${SIDEBAR_WIDTH}px` }}>
                    <Typography variant="body2" sx={{ fontSize: '12px' }} mb={1}>
                        Powered by
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Box sx={{ backgroundColor: 'white', borderRadius: '50%' }} p={0.3}>
                            <Avatar src={logo} sx={{ width: '20px', height: '20px' }} />
                        </Box>
                        <Box sx={{ backgroundColor: 'white', borderRadius: '50%' }} p={0.3}>
                            <Avatar src={aws} sx={{ width: '20px', height: '20px' }} />
                        </Box>
                    </Box>
                </Box>
            )}
        </Box>
    );
}

export default SidenavFooter;
