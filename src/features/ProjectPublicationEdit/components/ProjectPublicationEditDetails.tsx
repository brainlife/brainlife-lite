import { Box, Text, Link as ChakraLink } from '@chakra-ui/react';
import ProjectPublicationEditDetailsAuthors from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsAuthors';
import ProjectPublicationEditDetailsContributors from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsContributors';
import ProjectPublicationEditDetailsDescription from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsDescription';
import ProjectPublicationEditDetailsFundingSources from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsFundingSources';
import ProjectPublicationEditDetailsLicense from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsLicense';
import ProjectPublicationDetailsEditTags from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsTags';
import ProjectPublicationEditDetailsTitle from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsTitle';
import ProjectPublicationEditDetailsReadMe from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsReadMe';
import ProjectPublicationEditDetailsPub2 from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsPub2';
import FormField from '@/components/FormField';
import { Link } from 'react-router-dom';

function ProjectPublicationEditDetails() {
    return (
        <Box my="4">
            <FormField
                formLabel="Name"
                isRequired
                subText={
                    <Text mb="2" color="muted" fontSize="sm">
                        Name of the publication
                    </Text>
                }
            >
                <ProjectPublicationEditDetailsTitle />
            </FormField>

            <FormField formLabel="Description" isRequired>
                <ProjectPublicationEditDetailsDescription />
            </FormField>

            <FormField formLabel="Authors">
                <ProjectPublicationEditDetailsAuthors />
            </FormField>

            <FormField formLabel="Contributors">
                <ProjectPublicationEditDetailsContributors />
            </FormField>

            <FormField formLabel="">
                <ProjectPublicationEditDetailsFundingSources />
            </FormField>

            <FormField
                formLabel="ReadMe"
                subText={
                    <Text fontSize="sm" color="muted">
                        The readme supports{' '}
                        <ChakraLink
                            color="primary"
                            as={Link}
                            to="https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax"
                            target="_blank"
                        >
                            markdown format
                        </ChakraLink>
                    </Text>
                }
            >
                <ProjectPublicationEditDetailsReadMe />
            </FormField>

            <FormField formLabel="Publication Tags">
                <ProjectPublicationDetailsEditTags />
            </FormField>

            <FormField formLabel="License">
                <ProjectPublicationEditDetailsLicense />
            </FormField>

            <FormField
                formLabel="Pub2 Layout"
                subText={
                    <Text mb="2" color="muted" fontSize="sm">
                        Pub2 / pubform2 fields: custom URL, hero banner, gradients, groups, and group assets.
                    </Text>
                }
            >
                <ProjectPublicationEditDetailsPub2 />
            </FormField>
        </Box>
    );
}

export default ProjectPublicationEditDetails;
