import { Avatar, Box, Button, Heading, IconButton, useColorMode } from '@chakra-ui/react';
import { AddIcon } from '@chakra-ui/icons';
import ColorModeToggle from './ColorModeToggle';
import { Link } from 'react-router-dom';

export const NAVBAR_HEIGHT = '56px';
export const NAVBAR_HEIGHT_NUMBER = 56;

function Navbar() {
    const { colorMode } = useColorMode();

    return (
        <Box
            padding={{
                base: '0 2rem',
                md: '0 6rem',
                lg: '0 8rem',
                xl: '0 10rem',
            }}
            width="100%"
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            bgColor={colorMode}
            height={NAVBAR_HEIGHT}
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
                <Link to="#">
                    <IconButton ml="0.5rem" borderRadius="50%" aria-label="profile">
                        <Avatar size="sm" />
                    </IconButton>
                </Link>
                <ColorModeToggle />
            </Box>
        </Box>
    );
}

export default Navbar;
