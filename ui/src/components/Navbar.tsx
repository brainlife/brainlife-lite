import { Box, Button, Heading, useColorMode } from '@chakra-ui/react';
import { AddIcon } from '@chakra-ui/icons';

function Navbar() {
    const { colorMode } = useColorMode();

    return (
        <Box
            width="100%"
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            bgColor={colorMode}
            padding={2}
            px={10}
            height="56px"
        >
            <Box>
                <Heading size="md">Brainlife Lite</Heading>
            </Box>
            <Box>
                <Button leftIcon={<AddIcon />} backgroundColor="transparent">
                    New Project
                </Button>
                <Button backgroundColor="transparent">My Projects</Button>
            </Box>
        </Box>
    );
}

export default Navbar;
