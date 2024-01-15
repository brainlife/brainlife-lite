import {
    Button,
    Card,
    CardHeader,
    CardBody,
    Stat,
    StatLabel,
    StatNumber,
    StatHelpText,
    CardFooter,
    Box,
    useColorMode,
    Text,
} from '@chakra-ui/react';

function Projects() {
    const { colorMode, toggleColorMode } = useColorMode();

    return (
        <Box padding={10}>
            <Box>
                <Text mb={5}>Color mode: {colorMode}</Text>
                <Button color="primary" mb={5} onClick={() => toggleColorMode()}>
                    Toggle color mode
                </Button>
            </Box>

            <Card margin={4} padding={4} width={'md'}>
                <CardHeader>Statistics</CardHeader>
                <CardBody>
                    <Stat>
                        <StatLabel>Collected Fees</StatLabel>
                        <StatNumber>£0.00</StatNumber>
                        <StatHelpText>Feb 12 - Feb 28</StatHelpText>
                    </Stat>
                </CardBody>
                <CardFooter>
                    <Button>More Details</Button>
                </CardFooter>
            </Card>
        </Box>
    );
}

export default Projects;
