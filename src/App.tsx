import '@/App.css';
import AppRoutes from '@/AppRoutes';
import { Box, IconButton, ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { closeSnackbar, SnackbarProvider } from 'notistack';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Sidenav from './components/Sidenav/Sidenav.tsx';
import themeMui from './themeMui.ts';
import { useState } from 'react';
import { XIcon } from 'lucide-react';
import LoadingSnackbar from './components/LoadingSnackbar.tsx';
import { SIDEBAR_WIDTH, SIDEBAR_WIDTH_SMALL } from '@/components/Sidenav/Sidenav.types';

const queryClient = new QueryClient();

function App() {
    const LOCAL_STORAGE_KEY_PREFIX = 'sidenav-expanded-state';

    const [sidenavExpanded, setSidenavExpanded] = useState(() => {
        const value = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX);
        if (!value) return true;
        return value === 'true';
    });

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
                            <Sidenav
                                sidenavExpanded={sidenavExpanded}
                                setSidenavExpanded={() => {
                                    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX, String(!sidenavExpanded));
                                    setSidenavExpanded(!sidenavExpanded);
                                }}
                            />
                            <Box
                                sx={{
                                    marginLeft: sidenavExpanded ? `${SIDEBAR_WIDTH}px` : `${SIDEBAR_WIDTH_SMALL}px`,
                                    transition: '300ms ease-in-out',
                                    // query container for AppRoutesStyles' @container margins
                                    containerType: 'inline-size',
                                }}
                            >
                                <AppRoutes />
                            </Box>
                        </SnackbarProvider>
                    </ThemeProvider>
                </AuthProvider>
            </BrowserRouter>
        </QueryClientProvider>
    );
}

export default App;
