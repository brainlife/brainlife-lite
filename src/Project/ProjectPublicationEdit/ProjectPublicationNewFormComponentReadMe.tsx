import {
    FormControl,
    Box,
    Link as ChakraLink,
    Text,
    Tab,
    TabList,
    TabPanel,
    TabPanels,
    Tabs,
    Textarea,
    Heading,
} from '@chakra-ui/react';
import { ChangeEvent, memo } from 'react';
import { Link } from 'react-router-dom';
import Markdown from '../../components/Markdown/Markdown';

function ProjectPublicationNewFormComponentReadMe({
    value,
    onChange,
}: {
    value: string;
    onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
}) {
    return (
        <FormControl mt="4">
            <Box mb="2">
                <Heading size="sm" color="primary.400">
                    ReadMe
                </Heading>
                <Text fontSize="sm" color="muted">
                    The readme supports{' '}
                    <ChakraLink
                        color="primary"
                        as={Link}
                        to="https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax"
                        target="_blank"
                    >
                        markdown format
                    </ChakraLink>
                </Text>
            </Box>{' '}
            <Box>
                <Tabs colorScheme="primary" variant="enclosed">
                    <TabList>
                        <Tab>Edit</Tab>
                        <Tab>Preview</Tab>
                    </TabList>
                    <TabPanels>
                        <TabPanel p="0">
                            <Textarea
                                name="readme"
                                placeholder="my publication readme..."
                                rows={6}
                                borderTop="0"
                                borderTopLeftRadius={0}
                                borderTopRadius={0}
                                value={value}
                                onChange={onChange}
                            />
                        </TabPanel>
                        <TabPanel>
                            <Markdown markdown={value} />
                        </TabPanel>
                    </TabPanels>
                </Tabs>
            </Box>
        </FormControl>
    );
}

const Memoized = memo(ProjectPublicationNewFormComponentReadMe);

export default Memoized;
