import {
    Accordion,
    Avatar,
    Badge,
    Box,
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    Button,
    Heading,
    Text,
} from '@chakra-ui/react';
import { EditIcon } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useGetProjectById from '@hooks/useGetProjectById';
import useProjectPrivileges from '@hooks/useProjectPrivileges';
import ProjectOverviewAccordionItemReadMe from '@features/ProjectOverview/components/ProjectOverviewAccordionItemReadMe';
import ProjectOverviewAccordionItemRelatedArticles from '@features/ProjectOverview/components/ProjectOverviewAccordionItemRelatedArticles';
import ProjectOverviewSidePanel, { EProjectTab } from '@features/ProjectOverview/components/ProjectOverviewSidePanel';
import ExpandableText from '@components/ExpandableText';
import ProjectOverviewAccordionItemResourceUsage from '@features/ProjectOverview/components/ProjectOverviewAccordionItemCitations';

let debounce: NodeJS.Timeout;

function ProjectOverview() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: projectData } = useGetProjectById(projectId);
    const [currTabIndex, setCurrTabIndex] = useState(0);

    const { isAdmin } = useProjectPrivileges(projectId);

    const citationsAccordionRef = useRef<HTMLDivElement>(null);
    const readMeAccordionRef = useRef<HTMLDivElement>(null);
    const relatedArticlesAccordionRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onScroll = () => {
            clearTimeout(debounce);
            debounce = setTimeout(() => {
                if (
                    !citationsAccordionRef.current ||
                    !readMeAccordionRef.current ||
                    !relatedArticlesAccordionRef.current
                ) {
                    return;
                }
                const fromTop = window.scrollY + 20; // add 20 so that we pass the offsetTop
                if (relatedArticlesAccordionRef.current.offsetTop < fromTop) {
                    setCurrTabIndex(2);
                    return;
                } else if (citationsAccordionRef.current.offsetTop < fromTop) {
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

    const handleScrollTo = (tab: EProjectTab) => {
        switch (tab) {
            case EProjectTab.CITATIONS:
                if (!citationsAccordionRef.current) return;
                citationsAccordionRef.current.scrollIntoView({
                    behavior: 'smooth',
                });
                break;
            case EProjectTab.READ_ME:
                if (!readMeAccordionRef.current) return;
                readMeAccordionRef.current.scrollIntoView({
                    behavior: 'smooth',
                });
                break;
            case EProjectTab.RELATED_ARTICLES:
                if (!relatedArticlesAccordionRef.current) return;
                relatedArticlesAccordionRef.current.scrollIntoView({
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
        if (projectData?.relatedPapers?.length && projectData.relatedPapers.length > 0) {
            defaultIndex.push(2); // expand related papers if it exists
        }
        return defaultIndex;
    }, [projectData]);

    return (
        <Box mb={20}>
            <Breadcrumb mb="4">
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to="/projects">
                        Projects
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <Text color="secondary">{projectData?.name}</Text>
                </BreadcrumbItem>
            </Breadcrumb>
            <Box my={4} mb={8} display="flex">
                <Box mr="8" display="flex" alignItems="start">
                    <Avatar src={projectData?.avatar} size="lg" />
                </Box>
                <Box flexGrow={1}>
                    <Box>
                        <Heading size="md" color="primary">
                            {projectData?.name || ''}
                        </Heading>
                        <ExpandableText
                            noOfLines={3}
                            text={
                                <Text my={2} color="muted">
                                    {projectData?.desc || 'No description'}
                                </Text>
                            }
                        />
                        <Box mt="1">
                            {projectData?.create_date && (
                                <Badge p="1" px="2" colorScheme="primary" variant="subtle">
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
                {isAdmin && (
                    <Box w="240px" minW="240px" ml={4} textAlign="end">
                        <Button
                            leftIcon={<EditIcon size={20} />}
                            width="200px"
                            minW="200px"
                            colorScheme="secondary"
                            as={Link}
                            to="edit"
                            size="md"
                        >
                            Edit project details
                        </Button>
                    </Box>
                )}
            </Box>

            <Box display="flex" width="100%">
                <Box mr={4} flexGrow={1}>
                    <Accordion defaultIndex={defaultIndex} allowMultiple>
                        <ProjectOverviewAccordionItemReadMe readme={projectData?.readme} ref={readMeAccordionRef} />
                        <ProjectOverviewAccordionItemResourceUsage
                            projectGroupId={projectData?.group_id}
                            ref={citationsAccordionRef}
                        />
                        <ProjectOverviewAccordionItemRelatedArticles ref={relatedArticlesAccordionRef} />
                    </Accordion>
                </Box>
                <ProjectOverviewSidePanel currTabIndex={currTabIndex} onScrollTo={handleScrollTo} />
            </Box>
        </Box>
    );
}

export default ProjectOverview;
