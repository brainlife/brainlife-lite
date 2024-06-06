import { AccordionButton, AccordionIcon, AccordionItem, AccordionPanel, Box, Heading, Text } from '@chakra-ui/react';
import { forwardRef, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Guard from '../../components/Guard';
import useGetParticipantsByProjectId from '../../hooks/useGetParticipantsByProjectId';
import useProjectPrivileges from '../../hooks/useProjectPrivileges';
import './ProjectOverview.styles.css';
import ProjectOverviewAccordionItemParticipantInfoTable from './ProjectOverviewAccordionItemParticipantInfoTable';

const ProjectOverviewAccordionItemParticipantInfo = forwardRef(function ProjectOverviewAccordionItemParticipantInfo(
    props,
    ref: React.ForwardedRef<HTMLDivElement>
) {
    const { projectId } = useParams<{ projectId: string }>();
    const { isAdmin, isLoading, isMember } = useProjectPrivileges(projectId);
    const canAccess = !isLoading && (isAdmin || isMember);
    const { data } = useGetParticipantsByProjectId(projectId, canAccess);

    const subjects = useMemo(() => {
        if (!data?.subjects) return [];
        return data?.subjects;
    }, [data?.subjects]);

    return (
        <AccordionItem ref={ref}>
            <AccordionButton className="accordion-button">
                <Box flexGrow={1} py="2">
                    <Heading size="md" color="primary" textAlign="left" mb="1">
                        Participant Info {data?.subjects && `(${data?.subjects?.length})`}
                    </Heading>
                    {canAccess ? (
                        <Text fontSize="sm" color={subjects.length > 0 ? 'muted' : 'warning'} textAlign="left">
                            {subjects.length > 0
                                ? 'This section provides information for each subject and can be used for group analysis.'
                                : 'No participant data has been added yet'}
                        </Text>
                    ) : (
                        <></>
                    )}
                </Box>
                <AccordionIcon />
            </AccordionButton>
            <AccordionPanel pb={4} mt="4">
                <Box mb={4}>
                    <Guard
                        renderInstead={
                            <Text fontSize="sm" color="error">
                                Please contact one of the admins of this project to gain access.
                            </Text>
                        }
                        isAllowed={canAccess}
                    >
                        <ProjectOverviewAccordionItemParticipantInfoTable participants={data?.subjects} />
                    </Guard>
                </Box>
            </AccordionPanel>
        </AccordionItem>
    );
});

export default ProjectOverviewAccordionItemParticipantInfo;
