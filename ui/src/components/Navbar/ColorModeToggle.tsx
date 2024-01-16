import { MoonIcon, SunIcon } from '@chakra-ui/icons';
import { Box, Switch, useColorMode } from '@chakra-ui/react';

function ColorModeToggle() {
    const { colorMode, toggleColorMode } = useColorMode();
    console.log(colorMode);

    return (
        <Box mx={3} height="100%" display="flex" alignItems="center">
            <SunIcon />
            <Switch isChecked={colorMode === 'dark'} onChange={() => toggleColorMode()} mx={2} />
            <MoonIcon />
        </Box>
    );
}

export default ColorModeToggle;
