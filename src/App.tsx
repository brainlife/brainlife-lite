import '@/App.css';
import AppRoutes from '@/AppRoutes';
import { Box, IconButton, ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { closeSnackbar, SnackbarProvider } from 'notistack';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Sidenav from './components/Sidenav/Sidenav.tsx';
import themeMui from './themeMui.ts';
import { useEffect, useState } from 'react';
import { XIcon } from 'lucide-react';
import LoadingSnackbar from './components/LoadingSnackbar.tsx';
import { SIDEBAR_WIDTH, SIDEBAR_WIDTH_SMALL } from '@/components/Sidenav/Sidenav.types';
import SwitchUserBadge from './features/Admin/SwitchUserBadge';

const queryClient = new QueryClient();

function AppLayout() {
    const { pathname } = useLocation();
    const isPublicationViewer = pathname.startsWith('/pub-view/');
    const isLandingPage = pathname.startsWith('/landing') || pathname === '/landing';
    const isFullPage = isPublicationViewer || isLandingPage;
    const LOCAL_STORAGE_KEY_PREFIX = 'sidenav-expanded-state';
    const shouldResetScroll =
        /^\/apps(\/|$)/.test(pathname) ||
        /^\/datatypes(\/|$)/.test(pathname) ||
        /^\/projects(\/|$)/.test(pathname) ||
        /^\/resources(\/|$)/.test(pathname) ||
        /^\/research(\/|$)/.test(pathname) ||
        /^\/publications(\/|$)/.test(pathname) ||
        /^\/pubs(\/|$)/.test(pathname) ||
        /^\/projects\/[^/]+\/publications(\/|$)/.test(pathname) ||
        /^\/landing(\/|$)/.test(pathname);

    useEffect(() => {
        if (!shouldResetScroll) return;
        window.scrollTo(0, 0);
    }, [pathname, shouldResetScroll]);

    const [sidenavExpanded, setSidenavExpanded] = useState(() => {
        const value = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX);
        if (!value) return true;
        return value === 'true';
    });

    return (
        <SnackbarProvider
            Components={{
                loading: LoadingSnackbar,
            }}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            autoHideDuration={3000}
            maxSnack={5}
            action={(key) => (
                <IconButton sx={{ color: 'white' }} onClick={() => closeSnackbar(key)}>
                    <XIcon />
                </IconButton>
            )}
        >
            {!isFullPage && (
                <Sidenav
                    sidenavExpanded={sidenavExpanded}
                    setSidenavExpanded={() => {
                        localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX, String(!sidenavExpanded));
                        setSidenavExpanded(!sidenavExpanded);
                    }}
                />
            )}
            <Box
                sx={{
                    marginLeft: isFullPage
                        ? 0
                        : sidenavExpanded
                          ? `${SIDEBAR_WIDTH}px`
                          : `${SIDEBAR_WIDTH_SMALL}px`,
                    transition: '300ms ease-in-out',
                    containerType: 'inline-size',
                }}
            >
                <AppRoutes />
            </Box>
            {!isFullPage && <SwitchUserBadge />}
        </SnackbarProvider>
    );
}

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <AuthProvider>
                    <ThemeProvider theme={themeMui}>
                        <AppLayout />
                    </ThemeProvider>
                </AuthProvider>
            </BrowserRouter>
        </QueryClientProvider>
    );
}

export default App;
