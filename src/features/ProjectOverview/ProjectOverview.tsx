import Markdown from '@/components/Markdown/Markdown';
import { projectQueries } from '@/hooks/projectQueries';
import ProjectOverviewSideContent, {
    EProjectTab,
} from '@/features/ProjectOverview/components/ProjectOverviewSideContent';
import useProjectPrivileges from '@hooks/useProjectPrivileges';
import { Accordion, AccordionDetails, AccordionSummary, Box, Chip, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, FileIcon, Handshake, Pen } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import EditProjectDetailsAvatar from '../ProjectOverviewEdit/components/EditProjectDetailsAvatar';
import EditProjectDetailsDescription from '../ProjectOverviewEdit/components/EditProjectDetailsDescription';
import EditProjectDetailsName from '../ProjectOverviewEdit/components/EditProjectDetailsName';
import EditProjectDetailsReadMe from '../ProjectOverviewEdit/components/EditProjectDetailsReadMe';
import EditProjectPermissionsAccessPolicy from '../ProjectOverviewEdit/components/EditProjectPermissionsAccessPolicy';
import EditProjectPermissionsAgreements from '../ProjectOverviewEdit/components/EditProjectPermissionsAgreements';
import EditProjectPermissionsParticipantsInfo from '../ProjectOverviewEdit/components/EditProjectPermissionsParticipantInfo';
import EditProjectPermissionsUsersTable from '../ProjectOverviewEdit/components/EditProjectPermissionsUsersTable';
import ProjectOverviewAccordionItemResourceUsage from './components/ProjectOverviewAccordionItemCitations';
import ProjectOverviewAccordionItemRelatedArticles from './components/ProjectOverviewAccordionItemRelatedArticles';
import ProjectAgreementsDialog from './components/ProjectAgreementsDialog';

let debounce: NodeJS.Timeout;

function ProjectOverview() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: projectData } = useQuery(projectQueries.detail(projectId));
    const { isAdmin } = useProjectPrivileges(projectId);
    const [currTabIndex, setCurrTabIndex] = useState(isAdmin ? 0 : 2);
    const [agreementsDialogIsOpen, setAgreementsDialogIsOpen] = useState(false);

    const citationsAccordionRef = useRef<HTMLDivElement>(null);
    const readMeAccordionRef = useRef<HTMLDivElement>(null);
    const relatedArticlesAccordionRef = useRef<HTMLDivElement>(null);
    const editProjectDetailsAccordionRef = useRef<HTMLDivElement>(null);
    const editProjectPermissionsAccordionRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onScroll = () => {
            clearTimeout(debounce);
            debounce = setTimeout(() => {
                if (
                    !citationsAccordionRef.current ||
                    !readMeAccordionRef.current ||
                    !relatedArticlesAccordionRef.current ||
                    (isAdmin && !editProjectDetailsAccordionRef.current) ||
                    (isAdmin && !editProjectPermissionsAccordionRef.current)
                ) {
                    return;
                }
                const fromTop = window.scrollY + 20; // add 20 so that we pass the offsetTop

                if (relatedArticlesAccordionRef.current.offsetTop < fromTop) {
                    setCurrTabIndex(4);
                    return;
                } else if (citationsAccordionRef.current.offsetTop < fromTop) {
                    setCurrTabIndex(3);
                    return;
                } else if (readMeAccordionRef.current.offsetTop < fromTop) {
                    setCurrTabIndex(2);
                    return;
                } else if (
                    editProjectPermissionsAccordionRef.current &&
                    editProjectPermissionsAccordionRef.current.offsetTop < fromTop
                ) {
                    setCurrTabIndex(1);
                    return;
                } else if (
                    editProjectDetailsAccordionRef.current &&
                    editProjectDetailsAccordionRef.current.offsetTop < fromTop
                ) {
                    setCurrTabIndex(0);
                    return;
                } else {
                    //   this takes care of the case where we are at the very top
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
            case EProjectTab.EDIT_PROJECT_DETAILS:
                if (!editProjectDetailsAccordionRef.current) return;
                editProjectDetailsAccordionRef.current.scrollIntoView({
                    behavior: 'smooth',
                });
                break;
            case EProjectTab.EDIT_PROJECT_PERMISSIONS:
                if (!editProjectPermissionsAccordionRef.current) return;
                editProjectPermissionsAccordionRef.current.scrollIntoView({
                    behavior: 'smooth',
                });
                break;
            default:
                break;
        }
    };

    const agreements = projectData?.agreements || [];

    return (
        <Box mb={4}>
            <Box display="flex" my={2}>
                {projectData?.create_date && (
                    <Chip
                        size="small"
                        variant="outlined"
                        label={`Created: ${new Date(projectData.create_date).toLocaleDateString()}`}
                    />
                )}
                {projectData?.group_id && (
                    <Chip
                        style={{ marginLeft: '4px' }}
                        size="small"
                        variant="outlined"
                        label={`Group ID: ${projectData?.group_id}`}
                    />
                )}
                <ProjectAgreementsDialog
                    isOpen={agreementsDialogIsOpen}
                    onClose={() => setAgreementsDialogIsOpen(false)}
                    agreements={agreements}
                />
                <Chip
                    icon={<Handshake size={14} />}
                    color="primary"
                    sx={{
                        marginLeft: '4px',
                        ':hover': { backgroundColor: 'primary.light' },
                    }}
                    size="small"
                    variant="filled"
                    onClick={() => {
                        if (agreements.length > 0) {
                            setAgreementsDialogIsOpen(true);
                        }
                    }}
                    label={` ${agreements.length} data agreements`}
                />
                <Chip
                    style={{ marginLeft: '4px' }}
                    size="small"
                    variant="outlined"
                    label={projectData?.noPublicResource ? 'Not using public resources' : 'Using public resources'}
                    color={projectData?.noPublicResource ? 'warning' : 'success'}
                />
            </Box>

            <Box display="grid" gridTemplateColumns="repeat(12, 1fr)" width="100%">
                <Box gridArea="1 / 1 / 2 / 11">
                    {isAdmin && (
                        <Accordion
                            ref={editProjectDetailsAccordionRef}
                            sx={{
                                borderTop: '4px solid',
                                borderColor: isAdmin ? 'orange !important' : 'primary.main !important',
                                boxShadow: '0 4px 20px rgba(50, 110, 70, 0.2)',
                                marginBottom: '1.4rem',
                                borderRadius: '0px !important',
                            }}
                        >
                            <AccordionSummary expandIcon={<ChevronDown />}>
                                <Typography variant="h6" display="flex" alignItems="center">
                                    <Pen color="orange" style={{ marginRight: '8px' }} />
                                    Edit Project Details
                                </Typography>
                            </AccordionSummary>
                            <AccordionDetails sx={{ margin: '0 2rem' }}>
                                <Box>
                                    <Typography variant="body2" color="grey" mb={2}>
                                        Edit name, description, and project avatar
                                    </Typography>

                                    <Box mt={3}>
                                        <EditProjectDetailsName />
                                    </Box>

                                    <Box mt={3}>
                                        <EditProjectDetailsDescription />
                                    </Box>

                                    <Box mt={3}>
                                        <EditProjectDetailsAvatar />
                                    </Box>
                                </Box>
                            </AccordionDetails>
                        </Accordion>
                    )}

                    {isAdmin && (
                        <Accordion
                            ref={editProjectPermissionsAccordionRef}
                            sx={{
                                borderTop: '4px solid',
                                borderColor: isAdmin ? 'orange !important' : 'primary.main !important',
                                boxShadow: '0 4px 20px rgba(50, 110, 70, 0.2)',
                                marginBottom: '1.4rem',
                            }}
                        >
                            <AccordionSummary expandIcon={<ChevronDown />}>
                                <Typography variant="h6" display="flex" alignItems="center">
                                    <Pen color="orange" style={{ marginRight: '8px' }} />
                                    Edit Project Permissions
                                </Typography>
                            </AccordionSummary>
                            <AccordionDetails sx={{ margin: '0 2rem' }}>
                                <Box>
                                    <Typography variant="body2" color="gray">
                                        Edit access, project data agreements, and project admins/members/guests
                                    </Typography>

                                    <Box mt={3}>
                                        <EditProjectPermissionsAccessPolicy />
                                    </Box>

                                    <Box mt={3}>
                                        <EditProjectPermissionsParticipantsInfo />
                                    </Box>

                                    <Box mt={3}>
                                        <EditProjectPermissionsUsersTable />
                                    </Box>

                                    <Box mt={3}>
                                        <EditProjectPermissionsAgreements />
                                    </Box>
                                </Box>
                            </AccordionDetails>
                        </Accordion>
                    )}

                    <Accordion
                        ref={readMeAccordionRef}
                        defaultExpanded={!isAdmin}
                        sx={{
                            borderTop: '4px solid',
                            borderColor: isAdmin ? 'orange !important' : 'primary.main !important',
                            boxShadow: '0 4px 20px rgba(50, 110, 70, 0.2)',
                            marginBottom: '1.4rem',
                        }}
                    >
                        <AccordionSummary expandIcon={<ChevronDown />}>
                            <Typography
                                variant="h6"
                                display="flex"
                                alignItems="center"
                                sx={{ margin: isAdmin ? '' : '0 2rem' }}
                            >
                                {isAdmin && <Pen color="orange" style={{ marginRight: '8px' }} />}
                                ReadMe
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ margin: '0 2rem' }}>
                            {isAdmin ? (
                                <EditProjectDetailsReadMe />
                            ) : projectData?.readme ? (
                                <Markdown markdown={projectData?.readme} />
                            ) : (
                                <Typography color="warning">No ReadMe</Typography>
                            )}
                        </AccordionDetails>
                    </Accordion>

                    <Accordion
                        defaultExpanded
                        ref={citationsAccordionRef}
                        sx={{
                            borderTop: '4px solid',
                            borderColor: 'primary.light',
                            boxShadow: '0 4px 20px rgba(50, 110, 70, 0.2)',
                            marginBottom: '1.4rem',
                        }}
                    >
                        <AccordionSummary expandIcon={<ChevronDown />}>
                            <Typography variant="h6" sx={{ margin: '0 2rem' }}>
                                Citations
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ margin: '0 2rem' }}>
                            <ProjectOverviewAccordionItemResourceUsage />
                        </AccordionDetails>
                    </Accordion>

                    <Accordion
                        defaultExpanded
                        ref={relatedArticlesAccordionRef}
                        sx={{
                            borderTop: '4px solid',
                            borderColor: 'primary.light',
                            boxShadow: '0 4px 20px rgba(50, 110, 70, 0.2)',
                        }}
                    >
                        <AccordionSummary expandIcon={<ChevronDown />}>
                            <Typography variant="h6" sx={{ margin: '0 2rem' }}>
                                Related Articles ({projectData?.relatedPapers?.length || 0})
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ margin: '0 2rem' }}>
                            <ProjectOverviewAccordionItemRelatedArticles />
                        </AccordionDetails>
                    </Accordion>
                </Box>
                <Box gridArea="1 / 11 / 2 / 13">
                    <ProjectOverviewSideContent currTabIndex={currTabIndex} onScrollTo={handleScrollTo} />
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectOverview;
