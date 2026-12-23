import ConfirmationDialog from '@/ui/ConfirmationDialog';
import { EditFormCheckboxField } from '@/ui/Layout/EditFormField';
import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import UsersSelector from '@/domains/user/UsersSelector';
import { useAuth } from '@/app/AuthContext';
import useDeleteResource from '@/domains/resource/useDeleteResource';
import { userQueries } from '@/domains/user/userQueries';
import { IResource } from '@/domains/resource/Resource.model';
import { organizationQueries } from '@/domains/organization/organizationQueries';
import {
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    FormHelperText,
    FormLabel,
    Radio,
    RadioGroup,
    Stack,
    TextField,
} from '@mui/material';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ResourceProjectsEditor from '@/domains/resource/ResourceProjectsEditor';
import { organizationMemberIds } from '../Organizations/ResourceOrganization.helpers';
import ResourceSettingsOrganization from '../Organizations/ResourceSettingsOrganization';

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
    const nameId = useId();
    const descriptionId = useId();
    const avatarId = useId();
    const activeId = useId();
    const adminsId = useId();
    const adminIds = draft.admins ?? [];
    const { data: usersData, isLoading: isLoadingUsers } = useQuery({
        ...userQueries.byIds.ids(adminIds),
        placeholderData: keepPreviousData,
    });
    const selectedAdmins = useMemo(() => {
        const adminIdSet = new Set(draft.admins ?? []);
        return (usersData?.profiles ?? []).filter((user) => user.sub != null && adminIdSet.has(String(user.sub)));
    }, [draft.admins, usersData?.profiles]);
    // like the classic organization resource page, only the organization's people can administer its resource
    const { data: organization } = useQuery(organizationQueries.detail(draft.organization));
    const organizationMembers = useMemo(
        () => (organization ? organizationMemberIds(organization) : null),
        [organization]
    );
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
            <EditFormSection title="Resource type" description="Cannot be changed after creation." showDivider={false}>
                <PageSection layout="dualColumn">
                    <FormLabel>Type</FormLabel>
                    <RadioGroup value={draft.resource_type ?? 'ssh'}>
                        <FormControlLabel value="ssh" control={<Radio disabled />} label="SSH (traditional HPC)" />
                        <FormControlLabel value="aws_batch" control={<Radio disabled />} label="AWS Batch" />
                    </RadioGroup>
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Details"
                description="Name, description, and image shown for this resource."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <FormLabel htmlFor={nameId} required>
                        Name
                    </FormLabel>
                    <TextField
                        id={nameId}
                        fullWidth
                        size="medium"
                        value={draft.name || ''}
                        onChange={(event) => onUpdateField('name', event.target.value)}
                        placeholder="Resource Name"
                        required
                    />
                    <FormLabel htmlFor={descriptionId}>Description</FormLabel>
                    <TextField
                        id={descriptionId}
                        fullWidth
                        size="medium"
                        multiline
                        minRows={3}
                        value={draft.config?.desc || ''}
                        onChange={(event) => onUpdateConfig({ desc: event.target.value })}
                        placeholder="Describe this resource"
                    />
                    <FormLabel htmlFor={avatarId}>Avatar URL</FormLabel>
                    <TextField
                        id={avatarId}
                        fullWidth
                        size="medium"
                        type="url"
                        value={draft.avatar || ''}
                        onChange={(event) => onUpdateField('avatar', event.target.value)}
                        placeholder="https://example.com/resource.png"
                        helperText="Leave blank to use the default brainlife logo."
                    />
                </PageSection>
            </EditFormSection>

            {draft.organization && <ResourceSettingsOrganization organizationId={draft.organization} />}

            <EditFormSection
                title="Status"
                description="Uncheck this to temporarily disable this resource."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <FormLabel htmlFor={activeId}>Active</FormLabel>
                    <FormControlLabel
                        control={
                            <Checkbox
                                id={activeId}
                                checked={!!draft.active}
                                onChange={(event) => onUpdateField('active', event.target.checked)}
                            />
                        }
                        label="Active"
                        sx={{ ml: 0 }}
                    />
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Access"
                description="Who can edit this resource, and which projects can run on it."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <Box>
                        <FormLabel htmlFor={adminsId}>Admins</FormLabel>
                        <FormHelperText sx={{ mx: 0, lineHeight: 'normal' }}>
                            At least one admin is required.
                            {organizationMembers && ' Only members of the organization can be chosen.'}
                        </FormHelperText>
                    </Box>
                    <UsersSelector
                        id={adminsId}
                        size="medium"
                        placeholder="add admins..."
                        isLoading={isLoadingUsers}
                        selectedUsers={selectedAdmins}
                        excludeUser={
                            organizationMembers ? (user) => !organizationMembers.has(String(user._id)) : undefined
                        }
                        onSelectedUsersChange={(users) =>
                            onUpdateField(
                                'admins',
                                users.flatMap((user) => (user.sub != null ? [String(user.sub)] : []))
                            )
                        }
                    />
                    <Box>
                        <FormLabel>Projects</FormLabel>
                        <FormHelperText sx={{ mx: 0, lineHeight: 'normal' }}>
                            Any job submitted by a member of the selected projects can run on this resource. You must
                            administer a project to select it.
                            {draft.organization && ' Only projects in the organization are listed.'}
                        </FormHelperText>
                    </Box>
                    <Stack spacing={2}>
                        <ResourceProjectsEditor
                            groupIds={projectGroupIds}
                            userSub={auth.payload.sub?.toString()}
                            onChange={handleProjectGroupIdsChange}
                            organizationId={draft.organization}
                        />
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
                    <PageSection layout="dualColumn">
                        <FormLabel>Delete resource</FormLabel>
                        <Box>
                            <ConfirmationDialog
                                isOpen={deleteDialogIsOpen}
                                onClose={handleDeleteResource}
                                title="Are you sure you want to delete this resource?"
                                modalContent="This action cannot be undone."
                                cancelButtonText="Cancel"
                                okButtonText="Delete"
                                isLoading={isDeletingResource}
                            />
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
