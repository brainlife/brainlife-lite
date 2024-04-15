import { Card, CardBody, CardHeader, Box, Heading, Text, List, ListItem, ListIcon } from '@chakra-ui/react';
import { IPipeline } from '../../../hooks/useGetPipelines';
import { Link } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';

function ProjectPreprocessAutomationsListItem({ _id, name, description, apps }: IPipeline) {
    return (
        <Card
            as={Link}
            to={_id}
            mb="2"
            transition="200ms"
            _hover={{ backgroundColor: 'hover', transition: '200ms', cursor: 'pointer' }}
        >
            <CardHeader paddingBottom="0">
                <Heading size="md">{name}</Heading>
                <Text color="muted">{description}</Text>
            </CardHeader>
            <CardBody>
                <Box>
                    <Heading size="sm" mb="2">
                        Apps
                    </Heading>
                    <List>
                        {apps.length === 0 && <Text color="warning">No apps</Text>}
                        {apps.map((app) => (
                            <ListItem mb="1">
                                <ListIcon as={LayoutGrid} />
                                {app.name}
                            </ListItem>
                        ))}
                    </List>
                </Box>
            </CardBody>
        </Card>
    );
}

export default ProjectPreprocessAutomationsListItem;

// description: string;
// apps: {
//     _id: string;
//     name: string;
//     desc: string;
//     inputs: unknown[];
//     outputs: unknown[];
// }[];
