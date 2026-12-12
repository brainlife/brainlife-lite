import aws from '@/assets/aws.png';
import { redirectToBrainlifeLogin } from '@/contexts/AuthContext.helpers';
import { useAuth } from '@/contexts/AuthContext';
import { clearSwitchUserJwt, exitSwitchUser, isSwitchUserActive } from '@/features/Admin/switchUser.helpers';
import { userQueries } from '@/domains/user/userQueries';
import { Avatar, Box, Skeleton, Typography } from '@mui/material';
import { LogIn, LogOut, Undo2, X } from 'lucide-react';
import ColorModeToggle from './ColorModeToggle';
import { useState } from 'react';
import SidenavListButton from './SidenavListButton';
import SidenavListItemPopupMenu from './SidenavListItemPopupMenu';
import useBrainlifeLogo from './useBrainlifeLogo';
import { useQuery } from '@tanstack/react-query';

function SidenavFooter({ sidenavExpanded }: { sidenavExpanded: boolean }) {
    const { auth } = useAuth();
    const logo = useBrainlifeLogo();
    const { data, isLoading, isError } = useQuery(userQueries.detail(auth.payload?.sub?.toString()));
    const [isSwitchUserSession] = useState(() => isSwitchUserActive());

    const handleLogout = () => {
        localStorage.removeItem('jwt');
        clearSwitchUserJwt();
        window.location.href = '/projects';
    };

    const handleExitSwitchUser = () => {
        if (!exitSwitchUser()) return;
        window.location.href = '/';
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
                    sidenavExpanded={sidenavExpanded}
                    name="Error. Click to login"
                    sx={{ color: 'error.light', textWrap: 'nowrap' }}
                    icon={<X size={15} />}
                    onClick={handleLogin}
                />
            </Box>
        );
    }

    return (
        <Box sx={{ width: '100%' }}>
            {auth.payload.sub ? (
                <SidenavListItemPopupMenu
                    name={`${data?.fullname ?? ''} ${isSwitchUserSession ? ' (Impersonating)' : ''}`}
                    sidenavExpanded={sidenavExpanded}
                    children={[
                        ...(isSwitchUserSession
                            ? [
                                  {
                                      onClick: handleExitSwitchUser,
                                      name: 'Exit switch user',
                                      icon: <Undo2 />,
                                  },
                              ]
                            : []),
                        {
                            onClick: handleLogout,
                            name: 'Logout',
                            icon: <LogOut />,
                        },
                    ]}
                    icon={<Avatar sx={{ width: 16, height: 16 }} src={data?.sub?.toString()} />}
                />
            ) : (
                <SidenavListButton
                    sidenavExpanded={sidenavExpanded}
                    name="Login"
                    icon={<LogIn size={15} />}
                    onClick={handleLogin}
                />
            )}
            {sidenavExpanded ? (
                <Box py={1} sx={{ width: '100%', px: 0.5 }}>
                    <Typography variant="body2" sx={{ fontSize: '12px' }} mb={1}>
                        Powered by
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        <Box sx={{ backgroundColor: 'white', borderRadius: '50%' }} p={0.3}>
                            <Avatar src={logo} sx={{ width: '20px', height: '20px' }} />
                        </Box>
                        <Box sx={{ backgroundColor: 'white', borderRadius: '50%' }} p={0.3}>
                            <Avatar src={aws} sx={{ width: '20px', height: '20px' }} />
                        </Box>
                        <Box sx={{ ml: 'auto' }}>
                            <ColorModeToggle />
                        </Box>
                    </Box>
                </Box>
            ) : (
                <Box py={1} sx={{ display: 'flex', justifyContent: 'center' }}>
                    <ColorModeToggle />
                </Box>
            )}
        </Box>
    );
}

export default SidenavFooter;
