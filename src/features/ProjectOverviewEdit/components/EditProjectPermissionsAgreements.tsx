import { brainlifeDataUserAgreement } from '@assets/consents/brainlifeDataUserAgreement';
import { AddIcon } from '@chakra-ui/icons';
import {
    Box,
    Button,
    ButtonGroup,
    IconButton,
    Menu,
    MenuButton,
    MenuItem,
    MenuList,
    Text,
    useToast,
} from '@chakra-ui/react';
import EditProjectPermissionsAgreement from '@features/ProjectOverviewEdit/components/EditProjectPermissionsAgreement';
import useGetProjectById from '@hooks/useGetProjectById';
import useUpdateProjectById from '@hooks/useUpdateProjectById';
import { ChevronDown } from 'lucide-react';
import { useParams } from 'react-router-dom';

function EditProjectPermissionsAgreements() {
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending } = useUpdateProjectById();

    const agreements = data?.agreements || [];

    const handleAddAgreement = () => {
        if (!projectId) return;
        const updatedAgreements = [{ agreement: '', _id: undefined }, ...agreements];

        mutate(
            {
                _id: projectId,
                agreements: updatedAgreements,
            },
            {
                onSuccess: () => {
                    toast({
                        title: 'Added new agreement',
                        status: 'success',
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

    const handleAddBrainlifeDataUserAgreement = () => {
        if (!projectId) return;

        const updatedAgreements = [{ agreement: brainlifeDataUserAgreement, _id: undefined }, ...agreements];
        mutate(
            {
                _id: projectId,
                agreements: updatedAgreements,
            },
            {
                onSuccess: () => {
                    toast({
                        title: 'Added new agreement',
                        status: 'success',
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
        <Box>
            <Box mb="4" display="flex" justifyContent="flex-end">
                <Menu>
                    {({ isOpen }) => (
                        <>
                            <ButtonGroup variant="solid" size="sm" colorScheme="primary" isAttached={true}>
                                <Button
                                    borderRight="1px solid white"
                                    isLoading={isPending}
                                    onClick={handleAddAgreement}
                                    leftIcon={<AddIcon />}
                                >
                                    Add new agreement
                                </Button>
                                <MenuButton
                                    isActive={isOpen}
                                    as={IconButton}
                                    aria-label="more agreement options"
                                    icon={<ChevronDown />}
                                />
                                <MenuList>
                                    <MenuItem onClick={handleAddBrainlifeDataUserAgreement}>
                                        Add Brainlife Data User Agreement - Template
                                    </MenuItem>
                                </MenuList>
                            </ButtonGroup>
                        </>
                    )}
                </Menu>
            </Box>
            <Box>
                {agreements.length === 0 && <Text color="warning">No agreements</Text>}
                {agreements.map((agreement) => (
                    <EditProjectPermissionsAgreement key={agreement._id} {...agreement} />
                ))}
            </Box>
        </Box>
    );
}

export default EditProjectPermissionsAgreements;
