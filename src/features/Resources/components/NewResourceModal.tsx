import { useAuth } from '@/contexts/AuthContext';
import { EditFormCheckboxField } from '@/components/EditForm/EditFormField';
import useCreateResource from '@/hooks/useCreateResource';
import { ResourceType } from '@/models/Resource.model';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    FormControlLabel,
    Radio,
    RadioGroup,
    TextField,
    Typography,
} from '@mui/material';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ResourceProjectsEditor from './ResourceProjectsEditor';

interface NewResourceModalProps {
    isOpen: boolean;
    onClose: () => void;
}

function NewResourceModal({ isOpen, onClose }: NewResourceModalProps) {
    const [name, setName] = useState('');
    const [nameTouched, setNameTouched] = useState(false);
    const [resourceType, setResourceType] = useState<ResourceType>('ssh');
    const [selectedGroupIds, setSelectedGroupIds] = useState<number[]>([]);
    const [projectsTouched, setProjectsTouched] = useState(false);
    const [active, setActive] = useState(true);

    const navigate = useNavigate();
    const { auth } = useAuth();
    const { mutate: createResource, isPending } = useCreateResource();

    const isNameError = name.trim().length === 0;
    const isProjectsError = selectedGroupIds.length === 0;

    const handleClose = () => {
        setName('');
        setNameTouched(false);
        setResourceType('ssh');
        setSelectedGroupIds([]);
        setProjectsTouched(false);
        setActive(true);
        onClose();
    };

    const handleCreateResource = () => {
        setNameTouched(true);
        setProjectsTouched(true);
        if (isNameError || isProjectsError) return;

        const sub = auth.payload.sub?.toString();
        createResource(
            {
                name: name.trim(),
                resource_type: resourceType,
                active,
                admins: sub ? [sub] : [],
                gids: selectedGroupIds,
                config: { desc: '', services: [] },
            },
            {
                onSuccess: (newResource) => {
                    enqueueSnackbar('Resource created successfully!', { variant: 'success' });
                    handleClose();
                    navigate(`/resources/${newResource._id}/settings`);
                },
                onError: (error) => {
                    console.error('Failed to create resource:', error);
                    enqueueSnackbar('Failed to create resource. Please try again.', { variant: 'error' });
                },
            }
        );
    };

    return (
        <Dialog open={isOpen} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle variant="h6">Create New Resource</DialogTitle>

            <DialogContent>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, padding: '6px 0' }}>
                    <FormControl size="small">
                        <Typography>Resource Type</Typography>
                        <Typography variant="caption" color="text.secondary">
                            Cannot be changed after creation.
                        </Typography>
                        <RadioGroup
                            value={resourceType}
                            onChange={(e) => setResourceType(e.target.value as ResourceType)}
                        >
                            <FormControlLabel
                                value="ssh"
                                control={<Radio disabled={isPending} />}
                                label="SSH (traditional HPC)"
                            />
                            <FormControlLabel
                                value="aws_batch"
                                control={<Radio disabled={isPending} />}
                                label="AWS Batch"
                            />
                        </RadioGroup>
                    </FormControl>

                    <Box>
                        <Typography gutterBottom>Resource Name *</Typography>
                        <TextField
                            value={name}
                            onChange={(e) => {
                                setNameTouched(true);
                                setName(e.target.value);
                            }}
                            error={isNameError && nameTouched}
                            helperText={isNameError && nameTouched ? 'Resource name is required' : ''}
                            fullWidth
                            placeholder="My new resource"
                            disabled={isPending}
                        />
                    </Box>

                    <FormControl error={isProjectsError && projectsTouched} required>
                        <Typography>Projects</Typography>
                        <Typography gutterBottom variant="caption" color="text.secondary">
                            Any job submitted by a member of the projects you select above can run on this resource. You
                            must be the administrator of a project to select it.
                        </Typography>
                        <ResourceProjectsEditor
                            groupIds={selectedGroupIds}
                            onChange={(groupIds) => {
                                setProjectsTouched(true);
                                setSelectedGroupIds(groupIds);
                            }}
                            onBlur={() => setProjectsTouched(true)}
                            disabled={isPending}
                            error={isProjectsError && projectsTouched}
                            errorText="Please select at least one project"
                        />
                    </FormControl>

                    <EditFormCheckboxField
                        label="Active"
                        description="Uncheck this to temporarily disable this resource"
                        checked={active}
                        onChange={setActive}
                        disabled={isPending}
                    />
                </Box>
            </DialogContent>

            <DialogActions sx={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between' }}>
                <Button onClick={handleClose} disabled={isPending} color="error" size="small" disableElevation>
                    Cancel
                </Button>
                <Button
                    disabled={isNameError || isProjectsError}
                    onClick={handleCreateResource}
                    loading={isPending}
                    sx={{ width: 'initial' }}
                    size="small"
                    disableElevation
                    variant="contained"
                    color="primary"
                >
                    Create Resource
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default NewResourceModal;
