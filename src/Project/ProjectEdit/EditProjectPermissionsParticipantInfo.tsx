import { Alert, AlertIcon, Box, Checkbox, Heading, Spinner, Text, useToast } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import useGetProjectById from '../../hooks/useGetProjectById';
import { ChangeEvent } from 'react';
import useUpdateProjectById from '../../hooks/useUpdateProjectById';

function EditProjectPermissionsParticipantsInfo() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending } = useUpdateProjectById();
    const toast = useToast();

    const handleUpdatePublishParticipantsInfo = (event: ChangeEvent<HTMLInputElement>) => {
        if (!projectId) return;
        const checked = event.target.checked;
        mutate(
            {
                _id: projectId,
                publishParticipantsInfo: checked,
            },
            {
                onSuccess: (res) => {
                    toast({
                        status: 'success',
                        title: res.data.publishParticipantsInfo
                            ? 'Participants info is set to public, and will be included in publications'
                            : 'Participants info is set to private, and will not be included in publications',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
            }
        );
    };

    return (
        <Box mb="10">
            <Box mb="4" display="flex" justifyContent="space-between">
                <Box>
                    <Heading size="md" mb="1" color="primary.400">
                        Participant Info permissions
                    </Heading>
                </Box>
            </Box>
            <Box mt="6">
                {isPending ? (
                    <Spinner color="primary" />
                ) : (
                    <>
                        <Checkbox
                            colorScheme="primary"
                            isChecked={data?.publishParticipantsInfo}
                            onChange={handleUpdatePublishParticipantsInfo}
                        >
                            <Heading size="xs">Publish participant info</Heading>
                            <Text color="muted" fontSize="sm">
                                Checking this option will make participant info in this project public and it will
                                include participant info in publications.
                            </Text>
                        </Checkbox>
                        <Alert mt="2" size="sm" status="warning">
                            <AlertIcon />
                            <Text fontSize="sm">
                                Please be sure to only include information authorized by your IRB or consented by your
                                test subjects. <b>Do not include any identifiable information.</b>
                            </Text>
                        </Alert>
                    </>
                )}
            </Box>
        </Box>
    );
}

export default EditProjectPermissionsParticipantsInfo;
