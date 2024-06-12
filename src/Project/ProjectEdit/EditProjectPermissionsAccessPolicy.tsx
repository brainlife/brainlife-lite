import { Box, Checkbox, Heading, Radio, RadioGroup, Spinner, Stack, Text, useToast } from '@chakra-ui/react';
import { ChangeEvent } from 'react';
import { useParams } from 'react-router-dom';
import useGetProjectById from '../../hooks/useGetProjectById';
import useUpdateProjectById from '../../hooks/useUpdateProjectById';

function EditProjectPermissionsAccessPolicy() {
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate: updateAccessPolicy, isPending: updateAccessPolicyIsPending } = useUpdateProjectById();
    const { mutate: updateListed, isPending: updateListedIsPending } = useUpdateProjectById();

    const access = data?.access;

    const handleSaveAccess = (newVal: 'public' | 'private') => {
        if (!projectId) return;
        updateAccessPolicy(
            {
                _id: projectId,
                access: newVal,
                listed: newVal === 'public',
            },
            {
                onSuccess: (res) => {
                    toast({
                        status: 'success',
                        title: `Project access updated. Project access is now ${res.data.access}`,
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

    const handleSaveListed = (event: ChangeEvent<HTMLInputElement>) => {
        if (!projectId) return;
        const checked = event.target.checked;
        updateListed(
            {
                _id: projectId,
                listed: checked,
            },
            {
                onSuccess: (res) => {
                    toast({
                        status: 'success',
                        title: `Project is private ${res.data.listed ? 'but will be publicly listed' : 'and will not be listed'}`,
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

    if (updateAccessPolicyIsPending) {
        return (
            <Box mb="4">
                <Box mb="4">
                    <Heading size="sm" mb="2" color="primary.400">
                        Project Access
                    </Heading>
                </Box>
                <Box>
                    <Spinner color="primary" />
                </Box>
            </Box>
        );
    }

    return (
        <Box mb="10">
            <Box mb="4">
                <Heading size="md" mb="2" color="primary.400">
                    Project Access
                </Heading>
            </Box>
            <Box>
                <RadioGroup value={access} onChange={handleSaveAccess}>
                    <Stack>
                        <Radio value="public">
                            <Box>
                                <Heading size="sm">Public</Heading>
                                <Text color="muted" fontSize="sm">
                                    This gives read access to datasets for all users. Only project admins and members
                                    can update datasets.
                                </Text>
                            </Box>
                        </Radio>
                        <Radio value="private">
                            <Box>
                                <Heading size="sm">Private</Heading>
                                <Text color="muted" fontSize="sm">
                                    This gives read access to dataset for admins, members, and guests. Only project
                                    admins and members can update datasets.
                                </Text>
                            </Box>
                        </Radio>
                    </Stack>
                </RadioGroup>
            </Box>
            {access === 'private' && (
                <Box mt="6">
                    {updateListedIsPending ? (
                        <Spinner color="primary" />
                    ) : (
                        <Checkbox colorScheme="primary" isChecked={data?.listed} onChange={handleSaveListed}>
                            <Heading size="xs">Publicly list this private project</Heading>
                            <Text color="muted" fontSize="sm">
                                This will make the project details (name, description, readme) publicly
                                available/searchable, but will hide all project data.
                            </Text>
                        </Checkbox>
                    )}
                </Box>
            )}
        </Box>
    );
}

export default EditProjectPermissionsAccessPolicy;
