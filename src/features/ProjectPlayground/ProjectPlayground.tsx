import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Link as ChakraLink, Heading, Select, Tab, TabList, Tabs, Text } from '@chakra-ui/react';
import { EditIcon, LayoutList, Network } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProjectPlaygroundFlowchart from '@features/ProjectPlayground/components/ProjectPlaygroundFlowchart';
import ProjectPlaygroundDetailed from '@features/ProjectPlayground/components/ProjectPlaygroundDetailed';
import AppRoutesStyles from '@/AppRoutes.styles';

function ProjectPlayground() {
    const navigate = useNavigate();
    const [isFlowchartMode, setIsFlowchartMode] = useState(false);

    return (
        <Box margin={AppRoutesStyles.margin}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
                <ChakraLink onClick={() => navigate(-1)} color="primary">
                    Go back to previous page
                </ChakraLink>
            </Box>
            <Box mt="2">
                <Heading size="md">NKI Project Playground</Heading>
                <Text color="muted">Use this space to play with your data and test out new pipelines.</Text>
            </Box>
            <Box my="2" display="flex" justifyContent="space-between">
                <Box display="flex" alignItems="center">
                    <Text mr="4">Switching playground:</Text>
                    <Select width="400px" size="md">
                        <option>My test playground</option>
                        <option>Untitled</option>
                        <option>Testing new DWI pipeline</option>
                        <option>DWI tutorial</option>
                        <option>Testing new T1w pipeline</option>
                        <option>Troubleshooting T1w pipeline</option>
                    </Select>
                </Box>
                <Box>
                    <Button leftIcon={<AddIcon />} colorScheme="primary" width="200px">
                        New Playground
                    </Button>
                    <Button ml="2" leftIcon={<EditIcon />} colorScheme="orange" width="200px">
                        Edit name
                    </Button>
                </Box>
            </Box>
            <Tabs
                onChange={(e) => setIsFlowchartMode(e === 1)}
                my="6"
                colorScheme="primary"
                orientation="horizontal"
                variant="solid-rounded"
                index={isFlowchartMode ? 1 : 0}
            >
                <TabList>
                    <Tab value={0} _hover={{ backgroundColor: 'primary.100' }}>
                        <Box display="flex" flexDirection="column" alignItems="start">
                            <Heading display="flex" alignItems="center" size="sm">
                                <LayoutList style={{ marginRight: '10px' }} /> Detailed View
                            </Heading>
                        </Box>
                    </Tab>
                    <Tab value={1} _hover={{ backgroundColor: 'primary.100' }}>
                        <Box display="flex" flexDirection="column" alignItems="start">
                            <Heading display="flex" alignItems="center" size="sm">
                                <Network style={{ marginRight: '10px' }} /> Flowchart View
                            </Heading>
                        </Box>
                    </Tab>
                </TabList>
            </Tabs>
            <Box mt="4">{isFlowchartMode ? <ProjectPlaygroundFlowchart /> : <ProjectPlaygroundDetailed />}</Box>
        </Box>
    );
}

export default ProjectPlayground;
