import ConfirmationDialog from '@/components/ConfirmationDialog';
import { EditFormCheckboxField } from '@/components/Layout/EditFormField';
import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import UsersSelector from '@/components/selectors/UsersSelector';
import { useAuth } from '@/contexts/AuthContext';
import useDeleteResource from '@/hooks/useDeleteResource';
import { userQueries } from '@/hooks/userQueries';
import { IResource } from '@/models/Resource.model';
import { Box, Button, FormControlLabel, Radio, RadioGroup, Stack, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ResourceProjectsEditor from './ResourceProjectsEditor';

const PUBLIC_RESOURCE_GROUP_ID = 1;

function ResourceSettingsDetails({
    draft,
    onUpdateField,
    onUpdateConfig,
}: {
    draft: IResource;
    onUpdateField: <K extends keyof IResource>(field: K, value: IResource[K]) => void;
    onUpdateConfig: (updates: Partial<NonNullable<IResource['config']>>) => void;
}) {
    const [deleteDialogIsOpen, setDeleteDialogIsOpen] = useState(false);
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: deleteResource, isPending: isDeletingResource } = useDeleteResource();
    const { auth } = useAuth();

    const isBrainlifeAdmin = auth.payload.scopes?.warehouse?.includes('admin') ?? false;
    const { data: usersData, isLoading: isLoadingUsers } = useQuery(userQueries.byIds.ids([], true));
    const selectedAdmins = useMemo(() => {
        const adminIdSet = new Set(draft.admins ?? []);
        return (usersData?.profiles ?? []).filter((user) => user.sub != null && adminIdSet.has(String(user.sub)));
    }, [draft.admins, usersData?.profiles]);
    const currentGroupIds = draft.gids ?? [];
    const resourceIsAvailableToAllProjects = currentGroupIds.includes(PUBLIC_RESOURCE_GROUP_ID);
    const canConfigureAllProjects = isBrainlifeAdmin || resourceIsAvailableToAllProjects;
    const projectGroupIds = currentGroupIds.filter((groupId) => groupId !== PUBLIC_RESOURCE_GROUP_ID);

    const handleProjectGroupIdsChange = (groupIds: number[]) => {
        onUpdateField('gids', resourceIsAvailableToAllProjects ? [PUBLIC_RESOURCE_GROUP_ID, ...groupIds] : groupIds);
    };

    const handleAllProjectsChange = (checked: boolean) => {
        if (!isBrainlifeAdmin) {
            enqueueSnackbar({ variant: 'error', message: 'You are not authorized to configure this option' });
            return;
        }
        onUpdateField('gids', checked ? [PUBLIC_RESOURCE_GROUP_ID, ...projectGroupIds] : projectGroupIds);
    };

    const handleDeleteResource = (confirmed: boolean) => {
        if (!confirmed) {
            setDeleteDialogIsOpen(false);
            return;
        }

        if (!draft._id) return;

        deleteResource(draft._id, {
            onSuccess: () => {
                enqueueSnackbar({ variant: 'success', message: 'Resource deleted successfully' });
                setDeleteDialogIsOpen(false);
                navigate('/resources?scope=mine');
            },
            onError: () => {
                enqueueSnackbar({ variant: 'error', message: 'There was an error deleting this resource' });
            },
        });
    };

    return (
        <>
            <EditFormSection
                title="Details"
                description="Name and description shown for this resource."
                showDivider={false}
            >
                <PageSection>
                    <Stack spacing={2} mt={1}>
                        <TextField
                            fullWidth
                            size="medium"
                            label="Name"
                            value={draft.name || ''}
                            onChange={(event) => onUpdateField('name', event.target.value)}
                            placeholder="Resource Name"
                            required
                        />
                        <TextField
                            fullWidth
                            size="medium"
                            multiline
                            minRows={3}
                            label="Description"
                            value={draft.config?.desc || ''}
                            onChange={(event) => onUpdateConfig({ desc: event.target.value })}
                            placeholder="Describe this resource"
                        />
                    </Stack>
                </PageSection>
            </EditFormSection>

            <EditFormSection title="Resource type" description="Cannot be changed after creation." showDivider={false}>
                <PageSection>
                    <RadioGroup value={draft.resource_type ?? 'ssh'}>
                        <FormControlLabel value="ssh" control={<Radio disabled />} label="SSH (traditional HPC)" />
                        <FormControlLabel value="aws_batch" control={<Radio disabled />} label="AWS Batch" />
                    </RadioGroup>
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Status"
                description="Uncheck this to temporarily disable this resource."
                showDivider={false}
            >
                <PageSection>
                    <EditFormCheckboxField
                        label="Active"
                        checked={!!draft.active}
                        onChange={(checked) => onUpdateField('active', checked)}
                    />
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Admins"
                description="Users who can edit this resource. At least one admin is required."
                showDivider={false}
            >
                <PageSection>
                    <UsersSelector
                        size="medium"
                        placeholder="add admins..."
                        isLoading={isLoadingUsers}
                        selectedUsers={selectedAdmins}
                        onSelectedUsersChange={(users) =>
                            onUpdateField(
                                'admins',
                                users.flatMap((user) => (user.sub != null ? [String(user.sub)] : []))
                            )
                        }
                    />
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Projects"
                description="Any job submitted by a member of the selected projects can run on this resource. You must administer a project to select it."
                showDivider={false}
            >
                <PageSection>
                    <Stack spacing={2}>
                        <ResourceProjectsEditor groupIds={projectGroupIds} onChange={handleProjectGroupIdsChange} />
                        {canConfigureAllProjects && (
                            <EditFormCheckboxField
                                label="Make this resource available to all projects (brainlife admins only)"
                                description="This option sets this resource as public and allows all projects to run on it."
                                checked={resourceIsAvailableToAllProjects}
                                onChange={handleAllProjectsChange}
                            />
                        )}
                    </Stack>
                </PageSection>
            </EditFormSection>

            {draft._id && (
                <EditFormSection
                    title="Delete resource"
                    description="Permanently delete this resource. This action cannot be undone."
                    showDivider={false}
                >
                    <PageSection>
                        <ConfirmationDialog
                            isOpen={deleteDialogIsOpen}
                            onClose={handleDeleteResource}
                            title="Are you sure you want to delete this resource?"
                            modalContent="This action cannot be undone."
                            cancelButtonText="Cancel"
                            okButtonText="Delete"
                            isLoading={isDeletingResource}
                        />
                        <Box>
                            <Button
                                color="error"
                                variant="contained"
                                startIcon={<Trash2 size={16} />}
                                onClick={() => setDeleteDialogIsOpen(true)}
                            >
                                Delete resource
                            </Button>
                        </Box>
                    </PageSection>
                </EditFormSection>
            )}
        </>
    );
}

export default ResourceSettingsDetails;
