import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Alert,
    AlertIcon,
    Badge,
    Box,
    Checkbox,
    Heading,
    Tab,
    TabList,
    Tabs,
    Text,
    Textarea,
} from '@chakra-ui/react';

function ProjectOverview() {
    return (
        <Box>
            {Math.random() > 0.5 && (
                <Alert display="flex" borderRadius="sm">
                    <AlertIcon />
                    <Box>
                        <Heading size="xs">
                            You must consent to the following agreement(s) before accessing data on this project
                        </Heading>
                        <Text fontSize="sm">
                            This project contains data published from HCP project. You must have agreed to their data
                            access policy and be granted access to their data before accessing data in this project.
                        </Text>
                        <Checkbox mt="2" defaultChecked>
                            I agree
                        </Checkbox>
                    </Box>
                </Alert>
            )}
            <Box my={4}>
                <Heading size="md" color="primary">
                    My Project
                </Heading>
                <Box my={1}>
                    <Badge p="1" px="2" colorScheme="blue" variant="subtle">
                        Created: 2022-10-23
                    </Badge>
                    <Badge ml="2" p="1" px="2" colorScheme="teal" variant="subtle">
                        123 CPU Hours
                    </Badge>
                    <Badge ml="2" p="1" px="2" colorScheme="orange" variant="subtle">
                        Group ID: 2378
                    </Badge>
                </Box>
                <Text color="muted">
                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Rem quod aliquam culpa eligendi, nostrum
                    quos? Deleniti praesentium aut deserunt sequi id dolorem qui assumenda ipsum officia. Voluptas
                    quibusdam necessitatibus pariatur?
                </Text>
            </Box>

            <Tabs orientation="vertical" variant="line">
                <TabList>
                    <Tab display="flex" justifyContent="flex-start" py={4}>
                        <Heading size="md" textAlign="start">
                            ReadMe
                        </Heading>
                    </Tab>
                    <Tab display="flex" justifyContent="flex-start" py={4}>
                        <Heading size="md" textAlign="start">
                            Participant Info
                        </Heading>
                    </Tab>
                    <Tab display="flex" justifyContent="flex-start" py={4}>
                        <Heading size="md" textAlign="start">
                            App/Resource Usage
                        </Heading>
                    </Tab>
                    <Tab display="flex" justifyContent="flex-start" py={4}>
                        <Heading size="md" textAlign="start">
                            Related Articles
                        </Heading>
                    </Tab>
                </TabList>
            </Tabs>
            {/* 
            <Accordion my={4} defaultIndex={[0]} allowMultiple>
                <AccordionItem>
                    <AccordionButton>
                        <Box flexGrow={1}>
                            <Heading size="md" textAlign="left">
                                Project users
                            </Heading>
                        </Box>
                        <AccordionIcon />
                    </AccordionButton>
                    <AccordionPanel pb={4}>
                        Lorem ipsum dolor sit, amet consectetur adipisicing elit. Error eveniet eligendi consequatur
                        sapiente nostrum ex porro corrupti vero nisi ducimus nihil inventore similique ea odio
                        laboriosam, sunt, tempora dicta impedit?
                    </AccordionPanel>
                </AccordionItem>
                <AccordionItem>
                    <AccordionButton>
                        <Box flexGrow={1}>
                            <Heading size="md" textAlign="left">
                                ReadMe
                            </Heading>
                        </Box>
                        <AccordionIcon />
                    </AccordionButton>
                    <AccordionPanel pb={4}>
                        Lorem ipsum dolor sit, amet consectetur adipisicing elit. Error eveniet eligendi consequatur
                        sapiente nostrum ex porro corrupti vero nisi ducimus nihil inventore similique ea odio
                        laboriosam, sunt, tempora dicta impedit?
                    </AccordionPanel>
                </AccordionItem>
                <AccordionItem>
                    <AccordionButton>
                        <Box flexGrow={1}>
                            <Heading size="md" textAlign="left">
                                Participant Info (3)
                            </Heading>
                        </Box>
                        <AccordionIcon />
                    </AccordionButton>
                    <AccordionPanel pb={4}>
                        Lorem ipsum dolor sit, amet consectetur adipisicing elit. Error eveniet eligendi consequatur
                        sapiente nostrum ex porro corrupti vero nisi ducimus nihil inventore similique ea odio
                        laboriosam, sunt, tempora dicta impedit?
                    </AccordionPanel>
                </AccordionItem>
                <AccordionItem>
                    <AccordionButton>
                        <Box flexGrow={1}>
                            <Heading size="md" textAlign="left">
                                App Resource Usage
                            </Heading>
                        </Box>
                        <AccordionIcon />
                    </AccordionButton>
                    <AccordionPanel pb={4}>
                        Lorem ipsum dolor sit, amet consectetur adipisicing elit. Error eveniet eligendi consequatur
                        sapiente nostrum ex porro corrupti vero nisi ducimus nihil inventore similique ea odio
                        laboriosam, sunt, tempora dicta impedit?
                    </AccordionPanel>
                </AccordionItem>
                <AccordionItem>
                    <AccordionButton>
                        <Box flexGrow={1}>
                            <Heading size="md" textAlign="left">
                                Related Articles
                            </Heading>
                        </Box>
                        <AccordionIcon />
                    </AccordionButton>
                    <AccordionPanel pb={4}>
                        Lorem ipsum dolor sit, amet consectetur adipisicing elit. Error eveniet eligendi consequatur
                        sapiente nostrum ex porro corrupti vero nisi ducimus nihil inventore similique ea odio
                        laboriosam, sunt, tempora dicta impedit?
                    </AccordionPanel>
                </AccordionItem>
            </Accordion> */}

            <Box>
                <Heading size="md" my="4" textAlign="left">
                    Comments
                </Heading>
                <Box>
                    <Textarea placeholder="leave a comment" />
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectOverview;
