import { BrowserRouter } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar/Navbar';
import AppRoutes from './AppRoutes';
import { Box } from '@chakra-ui/react';

function App() {
    return (
        <BrowserRouter>
            <Navbar />
            <Box mx="10rem">
                <AppRoutes />
            </Box>
        </BrowserRouter>
    );
}

export default App;
