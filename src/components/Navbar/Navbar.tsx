import { getAuth } from '@/Auth';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Heading, Img } from '@chakra-ui/react';
import AvatarProfileProjectUserChakra from '@/components/AvatarProfile/AvatarProfileProjectUserChakra';
import { Link } from 'react-router-dom';
import './Navbar.styles.css';
import logo from '@assets/logo.svg';

export const NAVBAR_HEIGHT = '56px';
export const NAVBAR_HEIGHT_NUMBER = 56;

function Navbar() {
    const { payload } = getAuth();
    // const { colorMode } = useColorMode();

    return (
        <Box
            className="navbar"
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            height={NAVBAR_HEIGHT}
        >
            <Box display="flex" alignItems="center">
                <Img src={logo} w="40px" h="40px" mr="4" />
                <Heading color="white" size="md">
                    Brainlife Lite
                </Heading>
            </Box>
            <Box display="flex" alignItems="center" height="100%">
                <Link to="/projects/new">
                    <Button color="white" leftIcon={<AddIcon />} backgroundColor="transparent">
                        <Heading size="sm">New Project</Heading>
                    </Button>
                </Link>
                <Link to="/projects">
                    <Button backgroundColor="transparent">
                        <Heading color="white" size="sm">
                            My Projects
                        </Heading>
                    </Button>
                </Link>
                <Link to="/projects">
                    <Button backgroundColor="transparent">
                        <Heading color="white" size="sm">
                            Apps
                        </Heading>
                    </Button>
                </Link>
                <Link to="/projects">
                    <Button backgroundColor="transparent">
                        <Heading color="white" size="sm">
                            Datasets
                        </Heading>
                    </Button>
                </Link>
                <Link to="#">
                    <AvatarProfileProjectUserChakra userId={payload?.sub?.toString() || ''} showUsername={false} />
                </Link>
                {/* <ColorModeToggle /> */}
            </Box>
        </Box>
    );
}

export default Navbar;
