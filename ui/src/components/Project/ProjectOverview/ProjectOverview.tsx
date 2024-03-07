import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Alert,
    AlertIcon,
    Avatar,
    Badge,
    Box,
    Button,
    Checkbox,
    Heading,
    Tab,
    TabList,
    Tabs,
    Text,
    Textarea,
} from '@chakra-ui/react';
import { useRef } from 'react';
import { useParams } from 'react-router-dom';
import useGetProject from '../../../hooks/useGetProject';
import TooltipAvatar from '../../TooltipAvatar';
import ProjectOverviewAccordionItemParticipantInfo from './ProjectOverviewAccordionItemParticipantInfo';
import ProjectOverviewAccordionItemResourceUsage from './ProjectOverviewAccordionItemResourceUsage';
import { EditIcon, SettingsIcon } from 'lucide-react';

function ProjectOverview() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProject(projectId || '');

    const resourceUsageAccordionRef = useRef<HTMLDivElement>(null);

    const handleScrollTo = (tab: 'RESOURCE_USAGE') => {
        switch (tab) {
            case 'RESOURCE_USAGE':
                if (!resourceUsageAccordionRef.current) return;
                resourceUsageAccordionRef.current.scrollIntoView({
                    behavior: 'smooth',
                });
                break;
            default:
                break;
        }
    };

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
            <Box my={6} mb={8} display="flex">
                <Box mr="8" display="flex" alignItems="center">
                    <Avatar />
                </Box>
                <Box flexGrow={1}>
                    <Box>
                        <Heading size="lg" color="primary">
                            {data?.name || ''}
                        </Heading>
                        <Text my={2} color="muted">
                            {data?.desc || 'No description'}
                        </Text>
                        <Box>
                            {data?.create_date && (
                                <Badge p="1" px="2" colorScheme="blue" variant="subtle">
                                    Created: {new Date(data.create_date).toLocaleDateString()}
                                </Badge>
                            )}
                            <Badge ml="2" p="1" px="2" colorScheme="teal" variant="subtle">
                                123 CPU Hours
                            </Badge>
                            {Math.random() > 0.5 ? (
                                <Badge ml="2" p="1" px="2" colorScheme="green" variant="subtle">
                                    Using public resources
                                </Badge>
                            ) : (
                                <Badge ml="2" p="1" px="2" colorScheme="red" variant="subtle">
                                    Not using public resources
                                </Badge>
                            )}
                            {data?.group_id && (
                                <Badge ml="2" p="1" px="2" colorScheme="orange" variant="subtle">
                                    Group ID: {data.group_id}
                                </Badge>
                            )}
                        </Box>
                    </Box>
                </Box>
                <Button colorScheme="secondary">
                    Edit Project <EditIcon style={{ marginLeft: '10px' }} />
                </Button>
            </Box>

            <Box display="flex">
                <Box mr={4} flexGrow={1}>
                    <Accordion defaultIndex={[0, 1, 2, 3, 4]} allowMultiple>
                        <ProjectOverviewAccordionItemResourceUsage ref={resourceUsageAccordionRef} />
                        <ProjectOverviewAccordionItemParticipantInfo />
                        <AccordionItem>
                            <AccordionButton>
                                <Box flexGrow={1}>
                                    <Heading size="md" color="primary" py={4} textAlign="left">
                                        ReadMe
                                    </Heading>
                                </Box>
                                <AccordionIcon />
                            </AccordionButton>
                            <AccordionPanel pb={4}>
                                Lorem ipsum dolor sit, amet consectetur adipisicing elit. Error eveniet eligendi
                                consequatur sapiente nostrum ex porro corrupti vero nisi ducimus nihil inventore
                                similique ea odio laboriosam, sunt, tempora dicta impedit?
                            </AccordionPanel>
                        </AccordionItem>
                        <AccordionItem>
                            <AccordionButton>
                                <Box flexGrow={1}>
                                    <Heading size="md" color="primary" py={4} textAlign="left">
                                        Related Articles
                                    </Heading>
                                </Box>
                                <AccordionIcon />
                            </AccordionButton>
                            <AccordionPanel pb={4}>
                                Lorem ipsum dolor sit, amet consectetur adipisicing elit. Error eveniet eligendi
                                consequatur sapiente nostrum ex porro corrupti vero nisi ducimus nihil inventore
                                similique ea odio laboriosam, sunt, tempora dicta impedit?
                            </AccordionPanel>
                        </AccordionItem>
                    </Accordion>
                </Box>
                <Box w="238px" minW="240px" ml={4}>
                    <Box position="sticky" top={4}>
                        <Tabs index={2} orientation="vertical" variant="line">
                            <TabList>
                                <Tab
                                    onClick={() => handleScrollTo('RESOURCE_USAGE')}
                                    display="flex"
                                    justifyContent="flex-start"
                                    py={4}
                                >
                                    <Heading size="sm" textAlign="start">
                                        App Resource Usage
                                    </Heading>
                                </Tab>

                                <Tab display="flex" justifyContent="flex-start" py={4}>
                                    <Heading size="sm" textAlign="start">
                                        Project Users
                                    </Heading>
                                </Tab>

                                <Tab display="flex" justifyContent="flex-start" py={4}>
                                    <Heading size="sm" textAlign="start">
                                        Participant Info
                                    </Heading>
                                </Tab>
                                <Tab display="flex" justifyContent="flex-start" py={4}>
                                    <Heading size="sm" textAlign="start">
                                        ReadMe
                                    </Heading>
                                </Tab>
                                <Tab display="flex" justifyContent="flex-start" py={4}>
                                    <Heading size="sm" textAlign="start">
                                        Related Articles
                                    </Heading>
                                </Tab>
                            </TabList>
                        </Tabs>
                        <Box my={5}>
                            <Box>
                                <Heading size="xs" mb={2}>
                                    Admins
                                </Heading>
                                <Box>
                                    <TooltipAvatar size="xs" margin="2px" tooltipTitle="Zoha Arif" name="Zoha Arif" />
                                    <TooltipAvatar
                                        size="xs"
                                        margin="2px"
                                        tooltipTitle="Sophia Vinci-Booher"
                                        name="Sophia Vinci-Booher"
                                    />
                                    <TooltipAvatar
                                        size="xs"
                                        margin="2px"
                                        tooltipTitle="Anibal Solon Heinsfeld"
                                        name="Anibal Solon Heinsfeld"
                                    />
                                    <TooltipAvatar size="xs" margin="2px" tooltipTitle="Brad Caron" name="Brad Caron" />
                                    <TooltipAvatar
                                        size="xs"
                                        margin="2px"
                                        tooltipTitle="Giulia Berton"
                                        name="Giulia Berton"
                                    />
                                </Box>
                            </Box>
                            <Box>
                                <Heading size="xs" my={2}>
                                    Members
                                </Heading>
                                <Box>
                                    <TooltipAvatar
                                        size="xs"
                                        margin="2px"
                                        tooltipTitle="Emily Harriott"
                                        name="Emily Harriott"
                                    />
                                    <TooltipAvatar
                                        size="xs"
                                        margin="2px"
                                        tooltipTitle="Eric Wilkey"
                                        name="Eric Wilkey"
                                    />
                                    <TooltipAvatar size="xs" margin="2px" tooltipTitle="Susie Ju" name="Susie Ju" />
                                    <TooltipAvatar
                                        size="xs"
                                        margin="2px"
                                        tooltipTitle="Elton Cross"
                                        name="Elton Cross"
                                    />
                                    <TooltipAvatar size="xs" margin="2px" tooltipTitle="Brad Caron" name="Brad Caron" />
                                    <TooltipAvatar size="xs" margin="2px" tooltipTitle="Zoha Arif" name="Zoha Arif" />
                                </Box>
                            </Box>
                            <Box>
                                <Heading size="xs" my={2}>
                                    Guests
                                </Heading>
                                <Box>
                                    {false ? (
                                        <TooltipAvatar
                                            size="xs"
                                            margin="2px"
                                            tooltipTitle="Zoha Arif"
                                            name="Zoha Arif"
                                        />
                                    ) : (
                                        <Text color="warning">No guests</Text>
                                    )}
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>

            <Box my={10}>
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
