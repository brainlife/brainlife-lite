import { Box, Text, Link as ChakraLink } from '@chakra-ui/react';
import EditProjectDetailsName from '@features/ProjectOverviewEdit/components/EditProjectDetailsName';
import EditProjectDetailsDescription from '@features/ProjectOverviewEdit/components/EditProjectDetailsDescription';
import EditProjectDetailsAvatar from '@features/ProjectOverviewEdit/components/EditProjectDetailsAvatar';
import EditProjectDetailsReadMe from '@features/ProjectOverviewEdit/components/EditProjectDetailsReadMe';
import FormField from '@/components/FormField';
import { Link } from 'react-router-dom';

function EditProjectDetails() {
    return (
        <Box my="4">
            <FormField formLabel="Project Name" isRequired={true}>
                <EditProjectDetailsName />
            </FormField>
            <FormField formLabel="Project Description" isRequired={true}>
                <EditProjectDetailsDescription />
            </FormField>
            <FormField formLabel="Project Avatar">
                <EditProjectDetailsAvatar />
            </FormField>
            <FormField
                formLabel="Project ReadMe"
                subText={
                    <Text fontSize="sm" color="muted">
                        The project readme supports{' '}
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
                <EditProjectDetailsReadMe />
            </FormField>
        </Box>
    );
}

export default EditProjectDetails;
