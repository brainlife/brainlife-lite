import './App.css';
import AppRoutes from './AppRoutes';
import { Box, CssBaseline, IconButton, ThemeProvider, useMediaQuery } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { closeSnackbar, SnackbarProvider } from 'notistack';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AppRoutesContext } from './AppRoutesContext';
import { AuthProvider } from './AuthContext';
import CommandPalette from './CommandPalette';
import Sidenav from '@/app/Sidenav/Sidenav.tsx';
import theme from './theme';
import { useEffect, useState } from 'react';
import { XIcon } from 'lucide-react';
import LoadingSnackbar from './LoadingSnackbar.tsx';
import { SIDEBAR_WIDTH, SIDEBAR_WIDTH_SMALL } from '@/app/Sidenav/Sidenav.types';
import SwitchUserBadge from '@/features/Admin/SwitchUserBadge';

import { PublicCatalogCacheReadyContext, startPublicCatalogCache } from './publicDatasetCache';

const appRoutes = <AppRoutes />;
const queryClient = new QueryClient();
const publicCatalogCache = startPublicCatalogCache(queryClient);
if (import.meta.hot) import.meta.hot.dispose(() => publicCatalogCache.stop());

function AppLayout() {
    const { pathname } = useLocation();
    const compactViewport = useMediaQuery('(max-width: 900px)');
    const isPublicationViewer = pathname.startsWith('/pub-view/');
    const LOCAL_STORAGE_KEY_PREFIX = 'sidenav-expanded-state';
    const shouldResetScroll =
        /^\/apps(\/|$)/.test(pathname) ||
        /^\/public-datasets\/(dandi|ember|bossdb|library)\/[^/]+(\/|$)/.test(pathname) ||
        /^\/datatypes(\/|$)/.test(pathname) ||
        /^\/projects(\/|$)/.test(pathname) ||
        /^\/resources(\/|$)/.test(pathname) ||
        /^\/publications(\/|$)/.test(pathname) ||
        /^\/pubs(\/|$)/.test(pathname) ||
        /^\/projects\/[^/]+\/publications(\/|$)/.test(pathname);

    useEffect(() => {
        if (!shouldResetScroll) return;
        window.scrollTo(0, 0);
    }, [pathname, shouldResetScroll]);

    const [sidenavExpanded, setSidenavExpanded] = useState(() => {
        const value = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX);
        if (!value) return true;
        return value === 'true';
    });
    useEffect(() => {
        if (compactViewport && pathname === '/validation-engine') setSidenavExpanded(false);
    }, [compactViewport, pathname]);

    return (
        <SnackbarProvider
            Components={{
                loading: LoadingSnackbar,
            }}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            autoHideDuration={8000}
            maxSnack={5}
            action={(key) => (
                <IconButton sx={{ color: 'white' }} onClick={() => closeSnackbar(key)}>
                    <XIcon />
                </IconButton>
            )}
        >
            {!isPublicationViewer && (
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
                    marginLeft: isPublicationViewer
                        ? 0
                        : sidenavExpanded
                          ? `${SIDEBAR_WIDTH}px`
                          : `${SIDEBAR_WIDTH_SMALL}px`,
                    transition: '300ms ease-in-out',
                    containerType: 'inline-size',
                }}
            >
                <AppRoutesContext.Provider value={appRoutes}>{appRoutes}</AppRoutesContext.Provider>
            </Box>
            <SwitchUserBadge />
            {!isPublicationViewer && <CommandPalette />}
        </SnackbarProvider>
    );
}

function App() {
    const [catalogCacheReady, setCatalogCacheReady] = useState(false);
    useEffect(() => {
        let active = true;
        // Slow or blocked storage must not hold up live requests.
        const timeout = window.setTimeout(() => setCatalogCacheReady(true), 250);
        void publicCatalogCache.restored.then(() => {
            if (active) setCatalogCacheReady(true);
            window.clearTimeout(timeout);
        });
        return () => {
            active = false;
            window.clearTimeout(timeout);
        };
    }, []);

    return (
        <QueryClientProvider client={queryClient}>
            <PublicCatalogCacheReadyContext.Provider value={catalogCacheReady}>
                <BrowserRouter>
                    <AuthProvider>
                        <ThemeProvider
                            theme={theme}
                            defaultMode="system"
                            modeStorageKey="brainlife-color-mode"
                            disableTransitionOnChange
                            noSsr
                        >
                            <CssBaseline />
                            <AppLayout />
                        </ThemeProvider>
                    </AuthProvider>
                </BrowserRouter>
            </PublicCatalogCacheReadyContext.Provider>
        </QueryClientProvider>
    );
}

export default App;
