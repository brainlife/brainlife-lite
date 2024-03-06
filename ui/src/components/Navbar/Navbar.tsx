import { Box, Button, Heading, useColorMode } from '@chakra-ui/react';
import { AddIcon } from '@chakra-ui/icons';
import ColorModeToggle from './ColorModeToggle';
import { Link } from 'react-router-dom';

function Navbar() {
    const { colorMode } = useColorMode();

    return (
        <Box
            px="10rem"
            width="100%"
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            bgColor={colorMode}
            height="56px"
        >
            <Box>
                <Heading fontWeight={600} color="primary" size="md">
                    Brainlife Lite
                </Heading>
            </Box>
            <Box display="flex" alignItems="center" height="100%">
                <Link to="/projects/new">
                    <Button color="primary" leftIcon={<AddIcon />} backgroundColor="transparent">
                        <Heading size="sm">New Project</Heading>
                    </Button>
                </Link>
                <Link to="/projects">
                    <Button backgroundColor="transparent">
                        <Heading color="primary" size="sm">
                            My Projects
                        </Heading>
                    </Button>
                </Link>
                <ColorModeToggle />
            </Box>
        </Box>
    );
}

export default Navbar;
