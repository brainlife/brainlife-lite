import '@/App.css';
import AppRoutes from '@/AppRoutes';
import { Box, IconButton, ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { closeSnackbar, SnackbarProvider } from 'notistack';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/AuthContext';
import Sidenav from './components/Sidenav/Sidenav.tsx';
import themeMui from './themeMui.ts';
import { useState, useEffect } from 'react';
import { XIcon } from 'lucide-react';
import LoadingSnackbar from './components/LoadingSnackbar.tsx';

const queryClient = new QueryClient();

export const SIDEBAR_WIDTH = 250;
export const SIDEBAR_WIDTH_SMALL = 60;

function App() {
    const LOCAL_STORAGE_KEY_PREFIX = 'sidebar-expanded-state';

    const [expanded, setExpanded] = useState(() => {
        const value = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX);
        if (!value) return true;
        return value === 'true';
    });

    function AppContent() {
        const { auth, clearAuth } = useAuth();

        useEffect(() => {
            const jwt = localStorage.getItem('jwt');
            if (auth.jwt && !jwt) {
                clearAuth();
            }
        }, [auth.jwt, clearAuth]);

        if (!auth.jwt) {
            return <AppRoutes />;
        }

        return (
            <>
                <Sidenav
                    expanded={expanded}
                    setExpanded={() => {
                        localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX, String(!expanded));
                        setExpanded(!expanded);
                    }}
                />
                <Box
                    sx={{
                        marginLeft: expanded ? `${SIDEBAR_WIDTH}px` : `${SIDEBAR_WIDTH_SMALL}px`,
                        transition: '300ms ease-in-out',
                    }}
                >
                    <AppRoutes />
                </Box>
            </>
        );
    }

    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <AuthProvider>
                    <ThemeProvider theme={themeMui}>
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
                            <AppContent />
                        </SnackbarProvider>
                    </ThemeProvider>
                </AuthProvider>
            </BrowserRouter>
        </QueryClientProvider>
    );
}

export default App;
