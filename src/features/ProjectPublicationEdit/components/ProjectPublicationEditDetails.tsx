import { Box } from '@chakra-ui/react';
import ProjectPublicationEditDetailsAuthors from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsAuthors';
import ProjectPublicationEditDetailsContributors from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsContributors';
import ProjectPublicationEditDetailsDescription from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsDescription';
import ProjectPublicationEditDetailsFundingSources from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsFundingSources';
import ProjectPublicationEditDetailsLicense from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsLicense';
import ProjectPublicationDetailsEditTags from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsTags';
import ProjectPublicationEditDetailsTitle from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsTitle';
import ProjectPublicationEditDetailsReadMe from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsReadMe';

function ProjectPublicationEditDetails() {
    return (
        <Box my="4">
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditDetailsTitle />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditDetailsDescription />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditDetailsAuthors />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditDetailsContributors />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditDetailsFundingSources />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditDetailsReadMe />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationDetailsEditTags />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditDetailsLicense />
            </Box>
        </Box>
    );
}

export default ProjectPublicationEditDetails;
