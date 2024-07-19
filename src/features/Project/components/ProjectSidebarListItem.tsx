import { Box, Button, ButtonProps } from '@chakra-ui/react';
import { Link } from 'react-router-dom';

function ProjectSidebarListItem({
    labelContent,
    link,
    buttonStyles,
    isVisible = true,
    selected = false,
}: {
    labelContent: JSX.Element;
    link: string;
    selected: boolean;
    isVisible?: boolean;
    buttonStyles?: ButtonProps;
}) {
    return (
        <Box>
            {isVisible && (
                <Button
                    mb="2"
                    _hover={{ bgColor: 'currBgColor', color: 'primary' }}
                    bgColor={selected ? 'currBgColor' : 'iniital'}
                    color={selected ? 'primary' : 'black'}
                    colorScheme="white"
                    textAlign="start"
                    variant="ghost"
                    w="100%"
                    as={Link}
                    to={link}
                    display="flex"
                    justifyContent="start"
                    borderTopRightRadius={0}
                    borderBottomRightRadius={0}
                    fontSize="xl"
                    py="10"
                    pl="2"
                    {...buttonStyles}
                >
                    {labelContent}
                </Button>
            )}
        </Box>
    );
}

export default ProjectSidebarListItem;
