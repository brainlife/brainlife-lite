import { Box, Text, Link as ChakraLink } from '@chakra-ui/react';
import EditProjectPermissionsAccessPolicy from '@features/ProjectOverviewEdit/components/EditProjectPermissionsAccessPolicy';
import EditProjectPermissionsAgreements from '@features/ProjectOverviewEdit/components/EditProjectPermissionsAgreements';
import EditProjectPermissionsUsersTable from '@/features/ProjectOverviewEdit/components/EditProjectPermissionsUsersTable';
import EditProjectPermissionsParticipantsInfo from '@features/ProjectOverviewEdit/components/EditProjectPermissionsParticipantInfo';
import FormField from '@components/FormField';
import { Link } from 'react-router-dom';

function EditProjectPermissionsLegacy() {
    return (
        <Box my="4">
            <FormField formLabel="User permissions">
                <EditProjectPermissionsUsersTable />
            </FormField>
            <FormField formLabel="Access">
                <EditProjectPermissionsAccessPolicy />
            </FormField>
            <FormField formLabel="Participant Info Permissions">
                <EditProjectPermissionsParticipantsInfo />
            </FormField>
            <FormField
                formLabel="Project Agreements"
                subText={
                    <Text fontSize="sm" color="muted">
                        Users will have to agree to the terms below in order to access data in this project. Project
                        agreements support{' '}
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
                <EditProjectPermissionsAgreements />
            </FormField>
        </Box>
    );
}

export default EditProjectPermissionsLegacy;
