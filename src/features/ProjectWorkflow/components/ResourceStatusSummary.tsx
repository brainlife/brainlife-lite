import { WarningIcon } from '@chakra-ui/icons';
import { Box, Button, ButtonGroup, Heading, Icon } from '@chakra-ui/react';

function ResourceStatusSummary() {
    return (
        <Box h="100%">
            <Heading size="xs" mb="2">
                Resources / See history
            </Heading>
            <Box display="flex" h="200px">
                <Box h="100%">
                    <Box w="100%" mb="2">
                        <ButtonGroup w="100%" size="xs" isAttached variant="outline">
                            <Button w="100%" colorScheme="red">
                                Down
                            </Button>
                            <Button w="100%" colorScheme="green">
                                Up
                            </Button>
                            <Button variant="solid" w="100%" colorScheme="primary">
                                All
                            </Button>
                        </ButtonGroup>
                    </Box>
                    <Box w="180px" h="165px" bgColor="gray.50" overflowY="auto">
                        <Box mb="4px">
                            <Button
                                py="8px"
                                variant="ghost"
                                size="xs"
                                maxW="100%"
                                whiteSpace="wrap"
                                height="100%"
                                textAlign="start"
                                bgColor="red.100"
                            >
                                <Icon fontSize="20" mr="1" color="error">
                                    <WarningIcon />
                                </Icon>
                                Bridges2 @ PSC (RM-Shared)
                            </Button>
                        </Box>
                        <Box mb="4px">
                            <Button
                                py="8px"
                                variant="ghost"
                                size="xs"
                                maxW="100%"
                                whiteSpace="wrap"
                                height="100%"
                                textAlign="start"
                                bgColor="green.100"
                            >
                                Bridges2 @ PSC (RM-Shared)
                            </Button>
                        </Box>
                        <Box mb="4px">
                            <Button
                                py="8px"
                                variant="ghost"
                                size="xs"
                                maxW="100%"
                                whiteSpace="wrap"
                                height="100%"
                                textAlign="start"
                                bgColor="green.100"
                            >
                                Bridges2 @ PSC (RM-Shared)
                            </Button>
                        </Box>
                        <Box mb="4px">
                            <Button
                                py="8px"
                                variant="ghost"
                                size="xs"
                                maxW="100%"
                                whiteSpace="wrap"
                                height="100%"
                                textAlign="start"
                                bgColor="green.100"
                            >
                                Bridges2 @ PSC (RM-Shared)
                            </Button>
                        </Box>
                        <Box mb="4px">
                            <Button
                                py="8px"
                                variant="ghost"
                                size="xs"
                                maxW="100%"
                                whiteSpace="wrap"
                                height="100%"
                                textAlign="start"
                                bgColor="green.100"
                            >
                                Bridges2 @ PSC (RM-Shared)
                            </Button>
                        </Box>
                    </Box>
                </Box>
                <Box color="warning" flexGrow="1" fontSize="xs" bgColor="" px="4">
                    Select a resource on the left to see a summary
                </Box>
            </Box>
        </Box>
    );
}

export default ResourceStatusSummary;
