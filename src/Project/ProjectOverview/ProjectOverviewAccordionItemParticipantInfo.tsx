import { AccordionButton, AccordionIcon, AccordionItem, AccordionPanel, Box, Heading, Text } from '@chakra-ui/react';
import { forwardRef, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import useGetParticipantsByProjectId from '../../hooks/useGetParticipantsByProjectId';
import './ProjectOverview.styles.css';
import ProjectOverviewAccordionItemParticipantInfoTable from './ProjectOverviewAccordionItemParticipantInfoTable';
import Guard from '../../components/Guard';
import useGetProjectById from '../../hooks/useGetProjectById';

const ProjectOverviewAccordionItemParticipantInfo = forwardRef(function ProjectOverviewAccordionItemParticipantInfo(
    props,
    ref: React.ForwardedRef<HTMLDivElement>
) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: projectData } = useGetProjectById(projectId);

    // TODO: implement if !isAdmin || !isMember then prevent access
    const { data } = useGetParticipantsByProjectId(projectId, projectData.);

    // const isAllowed = projectData.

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
                    <Text fontSize="sm" color={subjects.length > 0 ? 'muted' : 'warning'} textAlign="left">
                        {subjects.length > 0
                            ? 'This section provides information for each subject and can be used for group analysis.'
                            : 'No participant data'}
                    </Text>
                </Box>
                <AccordionIcon />
            </AccordionButton>
            <AccordionPanel pb={4}>
                <Box mb={4}>
                    <Guard renderInstead={<>hello</>} isAllowed={false}>
                        <ProjectOverviewAccordionItemParticipantInfoTable participants={data?.subjects} />
                    </Guard>
                </Box>
            </AccordionPanel>
        </AccordionItem>
    );
});

export default ProjectOverviewAccordionItemParticipantInfo;
