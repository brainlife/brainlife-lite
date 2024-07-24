import {
    Accordion,
    Badge,
    Box,
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    Button,
    Card,
    Heading,
    Input,
    InputGroup,
    InputLeftAddon,
    Skeleton,
    Text,
} from '@chakra-ui/react';
import { Edit } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AvatarProfileProjectUser from '@components/AvatarProfile/AvatarProfileProjectUser';
import ExpandableText from '@components/ExpandableText';
import Markdown from '@components/Markdown/Markdown';
import useGetProjectById from '@hooks/useGetProjectById';
import useGetPublicationById from '@hooks/useGetPublicationById';
import ProjectPublicationRelease from '@features/ProjectPublication/components/ProjectPublicationRelease';
import ProjectPublicationSidePanel, { EPublicationTab } from './ProjectPublicationSidePanel';
import Citation from '@components/Citation';
import CopyButtonCitation from '@/components/CopyButton/CopyButtonCitation';
import ProjectPublicationShowLicenseInfo from '@components/ProjectPublicationLicenseInfo/ProjectPublicationShowLicenseInfo';

let debounce: NodeJS.Timeout;

function ProjectPublication() {
    const { publicationId, projectId } = useParams<{ publicationId: string; projectId: string }>();
    const {
        data: publication,
        isLoading: getPublicationIsLoading,
        isError: getPublicationIsError,
    } = useGetPublicationById(publicationId);
    const { data: project, isLoading: getProjectIsLoading, isError: getProjectIsError } = useGetProjectById(projectId);
    const [currentIndex, setCurrentIndex] = useState(0);

    const ref = useRef<
        {
            titleRef: HTMLDivElement | null;
            dataRef: HTMLHeadingElement | null;
            preprocessingRef: HTMLHeadingElement | null;
            analysisRef: HTMLHeadingElement | null;
        }[]
    >([]);
    const publicationTitleRef = useRef<HTMLHeadingElement>(null);

    useMemo(() => {
        if (!publication?.releases) return;
        ref.current = [];
        publication.releases.forEach(() => {
            ref.current.push({
                titleRef: null,
                dataRef: null,
                preprocessingRef: null,
                analysisRef: null,
            });
        });
    }, [publication?.releases]);

    const date = useMemo(() => {
        return new Date(publication?.create_date || '').toLocaleDateString();
    }, [publication?.create_date]);

    useEffect(() => {
        const onScroll = () => {
            clearTimeout(debounce);
            debounce = setTimeout(() => {
                const fromTop = window.scrollY + 20; // add 20 so that we pass the offsetTop

                let indexWasSetFlag = false;
                for (let i = ref.current.length - 1; i >= 0; i--) {
                    const scrollToSection = ref.current[i];
                    if (scrollToSection.analysisRef && scrollToSection.analysisRef.offsetTop < fromTop) {
                        indexWasSetFlag = true;
                        setCurrentIndex(i * 4 + 4);
                        return;
                    } else if (
                        scrollToSection.preprocessingRef &&
                        scrollToSection.preprocessingRef.offsetTop < fromTop
                    ) {
                        indexWasSetFlag = true;
                        setCurrentIndex(i * 4 + 3);
                        return;
                    } else if (scrollToSection.dataRef && scrollToSection.dataRef.offsetTop < fromTop) {
                        indexWasSetFlag = true;
                        setCurrentIndex(i * 4 + 2);
                        return;
                    } else if (scrollToSection.titleRef && scrollToSection.titleRef.offsetTop < fromTop) {
                        indexWasSetFlag = true;
                        setCurrentIndex(i * 4 + 1);
                        return;
                    }
                }

                if (!indexWasSetFlag) setCurrentIndex(0);
            }, 50);
        };

        window.addEventListener('scroll', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
        };
    }, []);

    const handleScroll = (index: number, tab: EPublicationTab) => {
        if (publicationTitleRef.current && tab === EPublicationTab.PUBLICATION) {
            publicationTitleRef.current.scrollIntoView({ behavior: 'smooth' });
            return;
        }
        if (!ref.current || ref.current.length === 0) return;
        const scrollToSection = ref.current[index];

        switch (tab) {
            case EPublicationTab.TITLE:
                if (!scrollToSection.titleRef) return;
                scrollToSection.titleRef.scrollIntoView({ behavior: 'smooth' });
                break;
            case EPublicationTab.DATA:
                if (!scrollToSection.dataRef) {
                    scrollToSection.titleRef?.scrollIntoView({ behavior: 'smooth' });
                } else {
                    scrollToSection.dataRef.scrollIntoView({ behavior: 'smooth' });
                }
                break;
            case EPublicationTab.PREPROCESSING:
                if (!scrollToSection.preprocessingRef) {
                    scrollToSection.titleRef?.scrollIntoView({ behavior: 'smooth' });
                } else {
                    scrollToSection.preprocessingRef.scrollIntoView({ behavior: 'smooth' });
                }
                break;
            case EPublicationTab.ANALYSIS:
                if (!scrollToSection.analysisRef) {
                    scrollToSection.titleRef?.scrollIntoView({ behavior: 'smooth' });
                } else {
                    scrollToSection.analysisRef.scrollIntoView({ behavior: 'smooth' });
                }
                break;
            default:
                break;
        }
    };

    if (getProjectIsLoading || getPublicationIsLoading) {
        return (
            <Box>
                <Skeleton mb="4" h="20px" />
                <Skeleton mb="4" h="40px" />
                <Skeleton mb="4" h="20px" />
                <Skeleton mb="4" h="30px" w="100px" />
                <Skeleton mb="4" h="20px" />
                <Skeleton mb="4" h="60px" />
                <Skeleton mb="4" h="60px" />
                <Skeleton mb="4" h="200px" />
            </Box>
        );
    }

    if (getProjectIsError || getPublicationIsError) {
        return (
            <Text color="error" my="4">
                There was an error loading the publication, please try again
            </Text>
        );
    }

    return (
        <Box mb="20">
            <Box>
                <Breadcrumb>
                    <BreadcrumbItem>
                        <BreadcrumbLink as={Link} to="/projects" color="primary">
                            Projects
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbItem>
                        <BreadcrumbLink as={Link} to={`/projects/${projectId}`} color="primary">
                            {project?.name}
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbItem>
                        <BreadcrumbLink as={Link} to={`/projects/${projectId}/publications`} color="primary">
                            Publications
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbItem>
                        <Text color="secondary">{publication?.name}</Text>
                    </BreadcrumbItem>
                </Breadcrumb>
            </Box>
            <Box display="flex" alignItems="flex-end">
                <Box flexGrow="1">
                    <Heading size="md" color="primary" ref={publicationTitleRef}>
                        {publication?.name}
                    </Heading>
                </Box>
                <Button
                    colorScheme="secondary"
                    w="240px"
                    minW="240px"
                    size="md"
                    leftIcon={<Edit />}
                    as={Link}
                    to={`/projects/${projectId}/publications/${publicationId}/edit`}
                >
                    Edit Publication
                </Button>
            </Box>
            <Box>
                <Box display="flex">
                    <Box mr={4} flexGrow={1}>
                        <ExpandableText
                            noOfLines={3}
                            text={publication?.desc}
                            textProps={{ color: 'muted', my: '2' }}
                        />
                        <Box>
                            <Badge p="1" mr="1" colorScheme="primary">
                                Created: {date}
                            </Badge>
                            {publication?.doi && (
                                <Badge p="1" colorScheme="primary">
                                    DOI: {publication?.doi}
                                </Badge>
                            )}
                        </Box>
                        <Box mt="2">
                            {(publication?.tags || []).map((tag, index) => (
                                <Badge mr="1" key={index}>
                                    {tag}
                                </Badge>
                            ))}
                        </Box>
                        <Box mt="4">
                            <Heading size="md" color="primary.400">
                                Citations
                            </Heading>
                            <Box mt="2">
                                {publication?.doi ? (
                                    <Box display="flex" justifyContent="space-between" alignItems="start">
                                        <Citation doi={publication?.doi || ''} />
                                        <CopyButtonCitation doi={publication?.doi} />
                                    </Box>
                                ) : (
                                    <Text color="warning" fontSize="sm">
                                        No citation
                                    </Text>
                                )}
                            </Box>
                        </Box>
                        <Box mt="4">
                            <Heading size="md" mb="2" color="primary.400">
                                Authors
                            </Heading>
                            {(publication?.authors || []).length === 0 && (
                                <Text color="warning" fontSize="sm">
                                    No authors
                                </Text>
                            )}
                            {(publication?.authors || []).map((author) => (
                                <AvatarProfileProjectUser showUsername userId={author} key={author} />
                            ))}
                        </Box>
                        <Box mt="4">
                            <Heading size="md" mb="2" color="primary.400">
                                Contributors
                            </Heading>
                            {(publication?.contributors || []).length === 0 && (
                                <Text color="warning" fontSize="sm">
                                    No contributors
                                </Text>
                            )}
                            {(publication?.contributors || []).map((contributor) => (
                                <AvatarProfileProjectUser showUsername userId={contributor} key={contributor} />
                            ))}
                        </Box>
                        <Box mt="4">
                            <Heading size="md" color="primary.400">
                                Funding Sources
                            </Heading>
                            <Text color="muted" mb="2" fontSize="sm">
                                This publication is funded by the following sources
                            </Text>
                            <Box>
                                {(publication?.fundings || []).length === 0 && (
                                    <Text color="warning" fontSize="sm">
                                        No funding sources
                                    </Text>
                                )}
                                {(publication?.fundings || []).map(({ id, _id, funder }) => (
                                    <InputGroup mb="1" size="sm" key={_id}>
                                        <InputLeftAddon w="200px" display="flex" justifyContent="center">
                                            {funder}
                                        </InputLeftAddon>
                                        <Input readOnly value={id} />
                                    </InputGroup>
                                ))}
                            </Box>
                        </Box>
                        <Box mt="4">
                            <Heading size="md" mb="2" color="primary.400">
                                ReadMe
                            </Heading>
                            {publication?.readme === '' && (
                                <Text color="warning" fontSize="sm">
                                    No readme
                                </Text>
                            )}
                            {publication?.readme && (
                                <Card mt="4" p="4" borderRadius="md" variant="outline">
                                    <Markdown markdown={publication?.readme || ''} />
                                </Card>
                            )}
                        </Box>
                        <Box mt="8">
                            <Heading size="md" color="primary.400">
                                Releases
                            </Heading>
                            <Accordion
                                mt="2"
                                defaultIndex={
                                    publication?.releases && publication.releases.length > 0
                                        ? [publication?.releases?.length - 1]
                                        : []
                                }
                                allowMultiple
                            >
                                {(publication?.releases || []).length === 0 && (
                                    <Text color="warning" fontSize="sm">
                                        No releases
                                    </Text>
                                )}
                                {(publication?.releases || []).map((release, index) => (
                                    <ProjectPublicationRelease key={release._id} ref={ref} {...release} index={index} />
                                ))}
                            </Accordion>
                        </Box>
                    </Box>
                    <ProjectPublicationSidePanel
                        onScroll={handleScroll}
                        currentTabIndex={currentIndex}
                        releases={publication?.releases || []}
                    />
                </Box>
                <Box mt="4">
                    <Heading size="md" color="primary.400">
                        License
                    </Heading>
                    <Box>
                        <ProjectPublicationShowLicenseInfo licenseId={publication?.license || ''} />
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectPublication;
