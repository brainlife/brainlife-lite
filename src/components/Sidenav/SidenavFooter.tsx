import { SIDEBAR_WIDTH } from '@/App';
import aws from '@/assets/aws.png';
import logo from '@/assets/logo.svg';
import { redirectToBrainlifeLogin, useAuth } from '@/contexts/AuthContext';
import { userQueries } from '@/hooks/userQueries';
import { Avatar, Box, Skeleton, Typography } from '@mui/material';
import { LogIn, LogOut, Plus, X } from 'lucide-react';
import { useState } from 'react';
import NewProjectModal from '../NewProjectModal';
import SidenavListButton from './SidenavListButton';
import SidenavListItemPopupMenu from './SidenavListItemPopupMenu';
import { useQuery } from '@tanstack/react-query';

function SidenavFooter({ expanded }: { expanded: boolean }) {
    const { auth } = useAuth();
    console.log(auth);
    const { data, isLoading, isError } = useQuery(userQueries.detail(auth.payload?.sub?.toString()));
    const [isOpen, setIsOpen] = useState(false);
    const handleLogout = () => {
        localStorage.removeItem('jwt');
        window.location.href = '/projects';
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
                    name="Error. Click to login"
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
                sx={{ py: 1.5 }}
                expanded={expanded}
                name="New project"
                icon={
                    <Box sx={{ width: '25px', height: '25px' }}>
                        <Plus size={28} />
                    </Box>
                }
                onClick={() => {
                    setIsOpen(true);
                }}
            />
            {auth.payload.sub ? (
                <SidenavListItemPopupMenu
                    buttonProps={{ sx: { py: 1.5 } }}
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
                <Box px={2} py={1} sx={{ width: `${SIDEBAR_WIDTH}px` }}>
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
