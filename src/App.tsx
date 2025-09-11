import '@/App.css';
import AppRoutes from '@/AppRoutes';
import { Box, IconButton, ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { closeSnackbar, SnackbarProvider } from 'notistack';
import { BrowserRouter } from 'react-router-dom';
import { updateAuth, updateAuthDev } from './Auth.ts';
import Sidebar from './components/Sidebar/Sidebar.tsx';
import themeMui from './themeMui.ts';
import { useState } from 'react';
import { XIcon } from 'lucide-react';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
        },
    },
});

if (import.meta.env.MODE === 'production') {
    updateAuth();
} else {
    updateAuthDev();
}

export const SIDEBAR_WIDTH = 240;
export const SIDEBAR_WIDTH_SMALL = 60;

function App() {
    const LOCAL_STORAGE_KEY_PREFIX = 'sidebar-expanded-state';

    const [expanded, setExpanded] = useState(() => {
        const value = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX);
        if (!value) return true;
        return value === 'true';
    });

    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <SnackbarProvider
                    anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                    autoHideDuration={3000}
                    maxSnack={5}
                    action={(key) => (
                        <IconButton sx={{ color: 'white' }} onClick={() => closeSnackbar(key)}>
                            <XIcon />
                        </IconButton>
                    )}
                >
                    <div>
                        <ThemeProvider theme={themeMui}>
                            <Sidebar expanded={expanded} setExpanded={setExpanded} />
                        </ThemeProvider>
                        <Box
                            sx={{
                                marginLeft: expanded ? `${SIDEBAR_WIDTH}px` : `${SIDEBAR_WIDTH_SMALL}px`,
                                transition: '300ms ease-in-out',
                            }}
                        >
                            <AppRoutes />
                        </Box>
                    </div>
                </SnackbarProvider>
            </BrowserRouter>
        </QueryClientProvider>
    );
}

export default App;
