import { Spinner, Switch, Button, Box, Heading, useToast, Text } from '@chakra-ui/react';
import { EditIcon, TrashIcon } from 'lucide-react';
import ConfirmationModalChakra from '../ConfirmationModalChakra';
import useDeleteRuleById from '@/hooks/useDeleteRuleById';
import useUpdateRuleById from '@/hooks/useUpdateRuleById';
import { Dispatch, SetStateAction, useState } from 'react';
import { IRule } from '@/models/Pipeline.model';
import { useNavigate, useParams } from 'react-router-dom';
import { LOCAL_STORAGE_KEY_PREFIX_PROCESSES } from '@/features/ProjectProcesses/hooks/useProcessesTableState';
import { IApp } from '@/models/App.model';

function FlowchartSideMenuRuleActions({
    rule,
    onClose,
    setEditMode,
}: {
    rule:
        | (IRule & {
              appRuleIdentifier: string;
          })
        | undefined;
    onClose: () => void;
    setEditMode: Dispatch<SetStateAction<boolean>>;
}) {
    const { mutate: deleteRule, isPending: deleteRuleIsPending } = useDeleteRuleById();
    const { mutate: updateRule, isPending: updateRuleIsPending } = useUpdateRuleById();
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const [confirmationModalIsOpen, setConfirmationModalIsOpen] = useState(false);

    const handleDeleteRule = () => {
        if (!rule?._id) return;

        deleteRule(
            {
                ruleId: rule?._id,
                projectId: rule?.project as string,
            },
            {
                onSuccess: () => {
                    toast({
                        title: 'Rule deleted',
                        status: 'success',
                        isClosable: true,
                        position: 'top-right',
                    });
                    setConfirmationModalIsOpen(false);
                    onClose();
                },
                onError: () => {
                    toast({
                        title: 'There was an error',
                        status: 'error',
                        isClosable: true,
                        position: 'top-right',
                    });
                },
            }
        );
    };

    const updateIsActive = (isActive: boolean) => {
        if (!rule?._id) return;

        updateRule(
            {
                rule: {
                    _id: rule._id,
                    active: isActive,
                },
                projectId: rule.project as string,
            },
            {
                onSuccess: () => {
                    toast({
                        title: 'Rule updated',
                        status: 'success',
                        isClosable: true,
                        position: 'top-right',
                    });
                },
                onError: () => {
                    toast({
                        title: 'There was an error',
                        status: 'error',
                        isClosable: true,
                        position: 'top-right',
                    });
                },
            }
        );
    };

    const handleCloseConfirmationModal = (ok: boolean | undefined) => {
        if (!ok) {
            setConfirmationModalIsOpen(false);
        } else {
            handleDeleteRule();
        }
    };

    return (
        <Box width="100%" display="flex" alignItems="center" justifyContent="space-between" mb="3">
            <Box w="130px" display="flex" justifyContent="center">
                {updateRuleIsPending ? (
                    <Spinner size="sm" />
                ) : (
                    <Box display="flex" alignItems="center" mr="2">
                        <Heading size="sm" mr="2">
                            {rule?.active ? 'ACTIVE' : 'INACTIVE'}
                        </Heading>
                        <Switch isChecked={rule?.active} onChange={(e) => updateIsActive(e.target.checked)} />
                    </Box>
                )}
            </Box>
            <Box display="flex" alignItems="center">
                <Button
                    size="sm"
                    mr="2"
                    colorScheme="primary"
                    onClick={() => {
                        if ((rule?.app as IApp)?.name) {
                            localStorage.setItem(
                                `${LOCAL_STORAGE_KEY_PREFIX_PROCESSES}${projectId}`,
                                JSON.stringify({
                                    columnFilters: [{ id: 'App', value: (rule?.app as IApp)?.name as string }],
                                    sorting: [],
                                })
                            );
                        }
                        navigate(`/projects/${projectId}/processing/processes`);
                    }}
                >
                    Manage Processes
                </Button>
                <Button
                    mr="2"
                    w="90px"
                    size="sm"
                    colorScheme="orange"
                    aria-label="edit"
                    onClick={() => setEditMode(true)}
                >
                    <EditIcon style={{ marginRight: '4px' }} size="18" /> Edit
                </Button>
                <ConfirmationModalChakra
                    isOpen={confirmationModalIsOpen}
                    onClose={handleCloseConfirmationModal}
                    isLoading={deleteRuleIsPending}
                    title="Delete Rule"
                    modalContent={
                        <Box>
                            <Text>Are you sure you want to delete this rule?</Text>
                            <Text my="2" fontWeight="bold">
                                Deleting this rule will also remove all jobs being processed by this rule.
                            </Text>
                            <Text>This action cannot be reversed.</Text>
                        </Box>
                    }
                />
                <Button
                    w="90px"
                    size="sm"
                    colorScheme="red"
                    aria-label="delete"
                    onClick={() => setConfirmationModalIsOpen(true)}
                >
                    <TrashIcon style={{ marginRight: '4px' }} size="18" />
                    Delete
                </Button>
            </Box>
        </Box>
    );
}

export default FlowchartSideMenuRuleActions;
