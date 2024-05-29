import { BrowserRouter } from 'react-router-dom';
import './App.css';
import AppRoutes from './AppRoutes';
import { useEffect } from 'react';
import { setJWTInAxios } from './axios.config';
import Navbar from './Navbar/Navbar';
import { ChakraProvider } from '@chakra-ui/react';
import theme from './theme.ts';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

function App() {
    useEffect(() => {
        const JWT = localStorage.getItem('jwt');
        setJWTInAxios(JWT || undefined);
    }, []);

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
