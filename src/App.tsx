import '@/App.css';
import AppRoutes from '@/AppRoutes';
import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SnackbarProvider } from 'notistack';
import { BrowserRouter } from 'react-router-dom';
import { updateAuth, updateAuthDev } from './Auth.ts';
import Sidebar from './components/Sidebar/Sidebar.tsx';
import themeMui from './themeMui.ts';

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

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <SnackbarProvider
                    anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                    autoHideDuration={3000}
                    maxSnack={5}
                >
                    {/* <CssBaseline /> TODO: ADD THIS BACK LATER */}
                    <div style={{ display: 'flex', maxWidth: '100vw', maxHeight: '100vh', overflow: 'hidden' }}>
                        <ThemeProvider theme={themeMui}>
                            <Sidebar />
                        </ThemeProvider>
                        <div style={{ flexGrow: 1, overflow: 'auto' }}>
                            <AppRoutes />
                        </div>
                    </div>
                </SnackbarProvider>
            </BrowserRouter>
        </QueryClientProvider>
    );
}

export default App;
