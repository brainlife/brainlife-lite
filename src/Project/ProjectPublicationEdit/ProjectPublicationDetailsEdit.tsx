import { Box } from '@chakra-ui/react';
import ProjectPublicationEditAuthors from './ProjectPublicationEditAuthors';
import ProjectPublicationEditContributors from './ProjectPublicationEditContributors';
import ProjectPublicationEditDescription from './ProjectPublicationEditDescription';
import ProjectPublicationEditFundingSources from './ProjectPublicationEditFundingSources';
import ProjectPublicationEditLicense from './ProjectPublicationEditLicense';
import ProjectPublicationEditTags from './ProjectPublicationEditTags';
import ProjectPublicationEditTitle from './ProjectPublicationEditTitle';
import ProjectPublicationEditReadMe from './ProjectPublicationReadMe';

function ProjectPublicationDetailsEdit() {
    return (
        <Box my="4">
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditTitle />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditDescription />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditLicense />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditFundingSources />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditAuthors />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditContributors />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditReadMe />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <ProjectPublicationEditTags />
            </Box>
        </Box>
    );
}

export default ProjectPublicationDetailsEdit;
