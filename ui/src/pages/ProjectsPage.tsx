import { Box, Card, CardBody, Heading, Text } from '@chakra-ui/react';
import { Link } from 'react-router-dom';

function Projects() {
    return (
        <Box py={5}>
            <Heading mb={4} fontWeight={600} size="xl" color="primary">
                My Projects
            </Heading>

            <Link to="/projects/1">
                <Card
                    _hover={{ cursor: 'pointer', backgroundColor: 'hover', transition: '0.2s' }}
                    transition="0.2s"
                    padding={4}
                    width={'md'}
                >
                    <CardBody>
                        <Heading size="md" mb={2}>
                            My Project
                        </Heading>
                        <Text>
                            Lorem ipsum dolor sit amet consectetur adipisicing elit. Eum eligendi, consequatur
                            accusantium nesciunt similique impedit iusto saepe labore modi nam voluptate aperiam totam
                            molestiae aliquid amet quo quos fugit dolore.
                        </Text>
                    </CardBody>
                </Card>
            </Link>
        </Box>
    );
}

export default Projects;
