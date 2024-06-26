import { Box } from '@chakra-ui/react';
import ProjectPublicationEditDetailsAuthors from './ProjectPublicationEditDetailsAuthors';
import ProjectPublicationEditDetailsContributors from './ProjectPublicationEditDetailsContributors';
import ProjectPublicationEditDetailsDescription from './ProjectPublicationEditDetailsDescription';
import ProjectPublicationEditDetailsFundingSources from './ProjectPublicationEditDetailsFundingSources';
import ProjectPublicationEditDetailsLicense from './ProjectPublicationEditDetailsLicense';
import ProjectPublicationDetailsEditTags from './ProjectPublicationEditDetailsTags';
import ProjectPublicationEditDetailsTitle from './ProjectPublicationEditDetailsTitle';
import ProjectPublicationEditDetailsReadMe from './ProjectPublicationEditDetailsReadMe';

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
