import '@/App.css';
import AppRoutes from '@/AppRoutes';
import theme from '@/theme.ts';
import { ChakraProvider } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { updateAuth, updateAuthDev } from './Auth.ts';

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
        <ChakraProvider theme={theme}>
            <QueryClientProvider client={queryClient}>
                <BrowserRouter>
                    <AppRoutes />
                </BrowserRouter>
            </QueryClientProvider>
        </ChakraProvider>
    );
}

export default App;
