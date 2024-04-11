import { BrowserRouter } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar/Navbar';
import AppRoutes from './AppRoutes';
import { Box } from '@chakra-ui/react';

function App() {
    return (
        <BrowserRouter>
            <Navbar />
            <Box
                margin={{
                    base: '0 2rem',
                    md: '0 6rem',
                    lg: '0 8rem',
                    xl: '0 10rem',
                }}
            >
                <AppRoutes />
            </Box>
        </BrowserRouter>
    );
}

export default App;
