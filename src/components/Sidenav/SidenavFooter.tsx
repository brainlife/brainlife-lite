import aws from '@/assets/aws.png';
import logo from '@/assets/logo.svg';
import { redirectToBrainlifeLogin } from '@/contexts/AuthContext.helpers';
import { useAuth } from '@/contexts/AuthContext';
import { clearSwitchUserJwt, exitSwitchUser, isSwitchUserActive } from '@/features/Admin/switchUser.helpers';
import { userQueries } from '@/hooks/userQueries';
import { Avatar, Box, Skeleton, Typography } from '@mui/material';
import { LogIn, LogOut, Plus, Undo2, X } from 'lucide-react';
import { useState } from 'react';
import NewProjectModal from '../NewProjectModal';
import SidenavListButton from './SidenavListButton';
import SidenavListItemPopupMenu from './SidenavListItemPopupMenu';
import { useQuery } from '@tanstack/react-query';

function SidenavFooter({ sidenavExpanded }: { sidenavExpanded: boolean }) {
    const { auth } = useAuth();
    const { data, isLoading, isError } = useQuery(userQueries.detail(auth.payload?.sub?.toString()));
    const [isOpen, setIsOpen] = useState(false);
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
                    icon={<X />}
                    onClick={handleLogin}
                />
            </Box>
        );
    }

    return (
        <Box sx={{ color: 'primary.contrastText', width: '100%' }}>
            <NewProjectModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
            <SidenavListButton
                sidenavExpanded={sidenavExpanded}
                name="New project"
                icon={<Plus size={18} />}
                onClick={() => {
                    setIsOpen(true);
                }}
            />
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
                    icon={<Avatar sx={{ width: 20, height: 20 }} src={data?.sub?.toString()} />}
                />
            ) : (
                <SidenavListButton
                    sidenavExpanded={sidenavExpanded}
                    name="Login"
                    icon={<LogIn size={18} />}
                    onClick={handleLogin}
                />
            )}
            {sidenavExpanded && (
                <Box py={1} sx={{ width: '100%', px: 0.5 }}>
                    <Typography variant="body2" sx={{ fontSize: '12px', color: 'text.secondary' }} mb={1}>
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
