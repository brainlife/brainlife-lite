import ConfirmationDialog from '@/components/ConfirmationDialog';
import { EditFormCheckboxField, EditFormField } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';
import { useAuth } from '@/contexts/AuthContext';
import useDeleteResource from '@/hooks/useDeleteResource';
import { IResource } from '@/models/Resource.model';
import { Box, Button, FormControlLabel, Radio, RadioGroup, TextField } from '@mui/material';
import { Trash2 } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ResourceProjectsEditor from './ResourceProjectsEditor';
import ProjectUsersEditor from '@/features/Project/components/ProjectUsersEditor';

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
        <EditFormSection
            title="Details"
            description="Resource type, name, and the projects that can use this resource."
        >
            <EditFormField label="Resource Type" helperText="Cannot be changed after creation." required showDivider>
                <RadioGroup value={draft.resource_type ?? 'ssh'}>
                    <FormControlLabel value="ssh" control={<Radio disabled />} label="SSH (traditional HPC)" />
                    <FormControlLabel value="aws_batch" control={<Radio disabled />} label="AWS Batch" />
                </RadioGroup>
            </EditFormField>

            <EditFormField label="Active" helperText="Check or uncheck to enable/disable this resource." showDivider>
                <EditFormCheckboxField
                    label={draft.active ? 'This resource is currently active' : 'This resource is currently inactive'}
                    checked={!!draft.active}
                    onChange={(checked) => onUpdateField('active', checked)}
                />
            </EditFormField>

            <EditFormField label="Resource Details" required showDivider>
                <TextField
                    fullWidth
                    size="medium"
                    label="Name"
                    sx={{ mt: 2 }}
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
                    sx={{ mt: 3 }}
                    label="Description"
                    value={draft.config?.desc || ''}
                    onChange={(event) => onUpdateConfig({ desc: event.target.value })}
                    placeholder="Describe this resource"
                />
            </EditFormField>

            <EditFormField label="Edit Admins" required showDivider>
                <ProjectUsersEditor
                    role="admins"
                    userIds={draft.admins || []}
                    onAddUser={(userSub) => onUpdateField('admins', [...(draft.admins || []), userSub])}
                    onRemoveUser={(userSub) =>
                        onUpdateField(
                            'admins',
                            (draft.admins || []).filter((id) => id !== userSub)
                        )
                    }
                />
            </EditFormField>

            <EditFormField
                label="Projects"
                helperText="Any job submitted by a member of the selected projects can run on this resource. You must administer a project to select it."
                required
                showDivider
            >
                <ResourceProjectsEditor groupIds={projectGroupIds} onChange={handleProjectGroupIdsChange} />
                {canConfigureAllProjects && (
                    <Box sx={{ mt: 3 }}>
                        <EditFormCheckboxField
                            label="Make this resource available to all projects (brainlife admins only)"
                            description="This option sets this resource as public and allows all projects to run on it."
                            checked={resourceIsAvailableToAllProjects}
                            onChange={handleAllProjectsChange}
                        />
                    </Box>
                )}
            </EditFormField>

            {draft._id && (
                <EditFormField
                    label="Delete Resource"
                    helperText="Permanently delete this resource. This action cannot be undone."
                    showDivider={false}
                >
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
                        disableElevation
                        onClick={() => setDeleteDialogIsOpen(true)}
                    >
                        <Trash2 size={14} style={{ marginRight: '4px' }} />
                        Delete resource
                    </Button>
                </EditFormField>
            )}
        </EditFormSection>
    );
}

export default ResourceSettingsDetails;
