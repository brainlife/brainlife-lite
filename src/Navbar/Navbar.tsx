import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Heading, useColorMode } from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import AvatarProfileProjectUser from '../components/AvatarProfileProjectUser';
import useAuth from '../hooks/useAuth';
import ColorModeToggle from './ColorModeToggle';

export const NAVBAR_HEIGHT = '56px';
export const NAVBAR_HEIGHT_NUMBER = 56;

function Navbar() {
    const { payload } = useAuth();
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
                <Heading color="primary" size="md">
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
                    <AvatarProfileProjectUser
                        userId={payload?.sub?.toString() || ''}
                        showUsername={false}
                        enableCopyEmail={false}
                    />
                </Link>
                <ColorModeToggle />
            </Box>
        </Box>
    );
}

export default Navbar;
