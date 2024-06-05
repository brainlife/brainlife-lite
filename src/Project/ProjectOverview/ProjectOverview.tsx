import { Accordion, Avatar, Badge, Box, Button, Heading, Text, Textarea } from '@chakra-ui/react';
import { EditIcon } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useGetProjectById from '../../hooks/useGetProjectById';
import ProjectOverviewAccordionItemParticipantInfo from './ProjectOverviewAccordionItemParticipantInfo';
import ProjectOverviewAccordionItemReadMe from './ProjectOverviewAccordionItemReadMe';
import ProjectOverviewAccordionItemRelatedArticles from './ProjectOverviewAccordionItemRelatedArticles';
import ProjectOverviewAccordionItemResourceUsage from './ProjectOverviewAccordionItemResourceUsage';
import ProjectOverviewSidePanel, { ETab } from './ProjectOverviewSidePanel';

let debounce: NodeJS.Timeout;

function ProjectOverview() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: projectData } = useGetProjectById(projectId);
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
                } else if (participantInfoAccordionRef.current.offsetTop < fromTop) {
                    setCurrTabIndex(2);
                    return;
                } else if (resourceUsageAccordionRef.current.offsetTop < fromTop) {
                    setCurrTabIndex(1);
                    return;
                } else {
                    // this takes care of the case where we are at the readme OR at the top above the readme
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

    const defaultIndex = useMemo(() => {
        const defaultIndex = [];
        if (projectData?.readme) {
            // expand readme if it exists
            defaultIndex.push(0);
        }
        defaultIndex.push(1); // always expand resource usage
        defaultIndex.push(2); // always expand participant info
        if (projectData?.relatedPapers?.length && projectData.relatedPapers.length > 0) {
            defaultIndex.push(3);
        }
        return defaultIndex;
    }, [projectData]);

    return (
        <Box>
            <Box my={6} mb={8} display="flex">
                <Box mr="8" display="flex" alignItems="center">
                    <Avatar src={projectData?.avatar} />
                </Box>
                <Box flexGrow={1}>
                    <Box>
                        <Heading size="lg" color="primary">
                            {projectData?.name || ''}
                        </Heading>
                        <Text my={2} color="muted">
                            {projectData?.desc || 'No description'}
                        </Text>
                        <Box>
                            {projectData?.create_date && (
                                <Badge p="1" px="2" colorScheme="blue" variant="subtle">
                                    Created: {new Date(projectData.create_date).toLocaleDateString()}
                                </Badge>
                            )}
                            <Badge
                                ml="2"
                                p="1"
                                px="2"
                                colorScheme={projectData?.noPublicResource ? 'red' : 'green'}
                                variant="subtle"
                            >
                                {projectData?.noPublicResource
                                    ? 'Not using public resources'
                                    : 'Using public resources'}
                            </Badge>
                            {projectData?.group_id && (
                                <Badge ml="2" p="1" px="2" colorScheme="orange" variant="subtle">
                                    Group ID: {projectData?.group_id}
                                </Badge>
                            )}
                        </Box>
                    </Box>
                </Box>
                <Button
                    leftIcon={<EditIcon size={20} style={{ marginLeft: '10px' }} />}
                    ml="4"
                    minWidth="200px"
                    colorScheme="secondary"
                    as={Link}
                    to="edit"
                >
                    Edit project details
                </Button>
            </Box>

            <Box display="flex" width="100%">
                <Box mr={4} flexGrow={1}>
                    <Accordion defaultIndex={defaultIndex} allowMultiple>
                        <ProjectOverviewAccordionItemReadMe readme={projectData?.readme} ref={readMeAccordionRef} />
                        <ProjectOverviewAccordionItemResourceUsage
                            projectGroupId={projectData?.group_id}
                            ref={resourceUsageAccordionRef}
                        />
                        <ProjectOverviewAccordionItemParticipantInfo ref={participantInfoAccordionRef} />
                        <ProjectOverviewAccordionItemRelatedArticles ref={relatedArticlesAccordionRef} />
                    </Accordion>
                </Box>
                <ProjectOverviewSidePanel currTabIndex={currTabIndex} onScrollTo={handleScrollTo} />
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
