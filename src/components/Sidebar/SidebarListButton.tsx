import { Button, ButtonProps, Box, Heading, Text } from '@chakra-ui/react';
import { Link } from 'react-router-dom';

function SidebarListButton({
    selected,
    icon,
    name,
    description,
    path,
    ...props
}: ButtonProps & { name: string; selected?: boolean; icon?: JSX.Element; description?: string; path?: string }) {
    return (
        <Box mb="1">
            <Button
                _hover={{ bgColor: 'gray.600', color: 'white' }}
                bgColor={selected ? 'gray.600' : ''}
                colorScheme="white"
                variant="ghost"
                w="100%"
                as={Link}
                display="flex"
                justifyContent="start"
                alignItems="center"
                py="2"
                h="100%"
                to={path}
                {...props}
            >
                <Box mr="2">{icon}</Box>
                <Box display="flex" flexDirection="column">
                    <Heading size="sm" display="flex" alignItems="center">
                        {name}
                    </Heading>
                    {description && (
                        <Text fontSize="12px" mt="4px" whiteSpace="wrap">
                            {description}
                        </Text>
                    )}
                </Box>
            </Button>
        </Box>
    );
}

export default SidebarListButton;
