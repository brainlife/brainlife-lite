import {
    Accordion,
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
import { EditIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import useGetProject from '../../../hooks/useGetProject';
import TooltipAvatar from '../../TooltipAvatar';
import ProjectOverviewAccordionItemParticipantInfo from './ProjectOverviewAccordionItemParticipantInfo';
import ProjectOverviewAccordionItemReadMe from './ProjectOverviewAccordionItemReadMe';
import ProjectOverviewAccordionItemRelatedArticles from './ProjectOverviewAccordionItemRelatedArticles';
import ProjectOverviewAccordionItemResourceUsage from './ProjectOverviewAccordionItemResourceUsage';

enum ETab {
    APP_RESOURCE_USAGE = 'APP_RESOURCE_USAGE',
    PARTICIPANT_INFO = 'PARTICIPANT_INFO',
    READ_ME = 'READ_ME',
    RELATED_ARTICLES = 'RELATED_ARTICLES',
    COMMENTS = 'COMMENTS',
}

let debounce: number;

function ProjectOverview() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProject(projectId || '');
    const [currTabIndex, setCurrTabIndex] = useState(0);

    const resourceUsageAccordionRef = useRef<HTMLDivElement>(null);
    const participantInfoAccordionRef = useRef<HTMLDivElement>(null);
    const readMeAccordionRef = useRef<HTMLDivElement>(null);
    const relatedArticlesAccordionRef = useRef<HTMLDivElement>(null);
    const commentsAccordionRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onScroll = () => {
            clearTimeout(debounce);
            debounce = setTimeout(() => {
                if (
                    !resourceUsageAccordionRef.current ||
                    !participantInfoAccordionRef.current ||
                    !readMeAccordionRef.current ||
                    !relatedArticlesAccordionRef.current ||
                    !commentsAccordionRef.current
                ) {
                    return;
                }
                const fromTop = window.scrollY + 20; // add 20 so that we pass the offsetTop
                if (relatedArticlesAccordionRef.current.offsetTop < fromTop) {
                    setCurrTabIndex(3);
                    return;
                } else if (readMeAccordionRef.current.offsetTop < fromTop) {
                    setCurrTabIndex(2);
                    return;
                } else if (participantInfoAccordionRef.current.offsetTop < fromTop) {
                    setCurrTabIndex(1);
                    return;
                } else if (resourceUsageAccordionRef.current.offsetTop < fromTop) {
                    setCurrTabIndex(0);
                    return;
                }
            }, 50);
        };

        window.addEventListener('scroll', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
        };
    }, []);

    const handleScrollTo = (tab: ETab) => {
        switch (tab) {
            case ETab.APP_RESOURCE_USAGE:
                if (!resourceUsageAccordionRef.current) return;
                resourceUsageAccordionRef.current.scrollIntoView({
                    behavior: 'smooth',
                });
                break;
            case ETab.PARTICIPANT_INFO:
                if (!participantInfoAccordionRef.current) return;
                participantInfoAccordionRef.current.scrollIntoView({
                    behavior: 'smooth',
                });
                break;
            case ETab.READ_ME:
                if (!readMeAccordionRef.current) return;
                readMeAccordionRef.current.scrollIntoView({
                    behavior: 'smooth',
                });
                break;
            case ETab.RELATED_ARTICLES:
                if (!relatedArticlesAccordionRef.current) return;
                relatedArticlesAccordionRef.current.scrollIntoView({
                    behavior: 'smooth',
                });
                break;
            case ETab.COMMENTS:
                if (!commentsAccordionRef.current) return;
                commentsAccordionRef.current.scrollIntoView({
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
                <Button ml="4" minWidth="200px" colorScheme="secondary">
                    Edit project details <EditIcon size={20} style={{ marginLeft: '10px' }} />
                </Button>
            </Box>

            <Box display="flex">
                <Box mr={4} flexGrow={1}>
                    <Accordion defaultIndex={[0, 1, 2, 3, 4]} allowMultiple>
                        <ProjectOverviewAccordionItemResourceUsage ref={resourceUsageAccordionRef} />
                        <ProjectOverviewAccordionItemParticipantInfo ref={participantInfoAccordionRef} />
                        <ProjectOverviewAccordionItemReadMe ref={readMeAccordionRef} />
                        <ProjectOverviewAccordionItemRelatedArticles ref={relatedArticlesAccordionRef} />
                    </Accordion>
                </Box>
                <Box w="238px" minW="240px" ml={4}>
                    <Box position="sticky" top={4}>
                        <Tabs index={currTabIndex} orientation="vertical" variant="line">
                            <TabList>
                                <Tab
                                    onClick={() => handleScrollTo(ETab.APP_RESOURCE_USAGE)}
                                    display="flex"
                                    justifyContent="flex-start"
                                    py={4}
                                >
                                    <Heading size="sm" textAlign="start">
                                        App Resource Usage
                                    </Heading>
                                </Tab>
                                <Tab
                                    onClick={() => handleScrollTo(ETab.PARTICIPANT_INFO)}
                                    display="flex"
                                    justifyContent="flex-start"
                                    py={4}
                                >
                                    <Heading size="sm" textAlign="start">
                                        Participant Info
                                    </Heading>
                                </Tab>
                                <Tab
                                    onClick={() => handleScrollTo(ETab.READ_ME)}
                                    display="flex"
                                    justifyContent="flex-start"
                                    py={4}
                                >
                                    <Heading size="sm" textAlign="start">
                                        ReadMe
                                    </Heading>
                                </Tab>
                                <Tab
                                    onClick={() => handleScrollTo(ETab.RELATED_ARTICLES)}
                                    display="flex"
                                    justifyContent="flex-start"
                                    py={4}
                                >
                                    <Heading size="sm" textAlign="start">
                                        Related Articles
                                    </Heading>
                                </Tab>
                                <Tab
                                    onClick={() => handleScrollTo(ETab.COMMENTS)}
                                    display="flex"
                                    justifyContent="flex-start"
                                    py={4}
                                >
                                    <Heading size="sm" textAlign="start">
                                        Comments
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
                                        <Text fontSize="sm" color="warning">
                                            No guests
                                        </Text>
                                    )}
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>

            <Box my={10}>
                <Heading ref={commentsAccordionRef} size="md" my="4" textAlign="left">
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
