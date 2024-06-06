import { ChakraProvider } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import './App.css';
import AppRoutes from './AppRoutes';
import Navbar from './Navbar/Navbar';
import { setJWTInAxios } from './axios.config';
import theme from './theme.ts';

const queryClient = new QueryClient();

const JWT = localStorage.getItem('jwt');
setJWTInAxios(JWT || undefined);
console.log('hello');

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
