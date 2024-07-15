import { ChakraProvider } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import '@/App.css';
import AppRoutes from '@/AppRoutes';
import { updateAuth } from './Auth.ts';
import Navbar from '@components/Navbar/Navbar';
import theme from '@/theme.ts';

const queryClient = new QueryClient();

updateAuth();

function App() {
    return (
        <ChakraProvider theme={theme}>
            <QueryClientProvider client={queryClient}>
                <BrowserRouter>
                    <Navbar />
                    <AppRoutes />
                </BrowserRouter>
            </QueryClientProvider>
        </ChakraProvider>
    );
}

export default App;
