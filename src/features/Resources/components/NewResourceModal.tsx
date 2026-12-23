import BaseModal from '@/ui/Layout/BaseModal';
import { EditFormCheckboxField } from '@/ui/Layout/EditFormField';
import { useAuth } from '@/app/AuthContext';
import useCreateResource from '@/domains/resource/useCreateResource';
import { IResource, ResourceType } from '@/domains/resource/Resource.model';
import { generateSshKeyPair } from '@/lib/generateSshKeyPair';
import { Box, Button, FormControl, FormControlLabel, Radio, RadioGroup, TextField, Typography } from '@mui/material';
import { enqueueSnackbar } from 'notistack';
import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ResourceProjectsEditor from './ResourceProjectsEditor';

type SshLogin = Pick<NonNullable<IResource['config']>, 'hostname' | 'username' | 'workdir' | 'io_hostname'>;

const EMPTY_SSH_LOGIN: Required<SshLogin> = { hostname: '', username: '', workdir: '', io_hostname: '' };

const SSH_LOGIN_FIELDS: { field: keyof SshLogin; label: string; placeholder: string; required: boolean }[] = [
    { field: 'hostname', label: 'Hostname', placeholder: 'login.cluster.example.edu', required: true },
    { field: 'username', label: 'Username', placeholder: 'brlife', required: true },
    { field: 'workdir', label: 'Workdir', placeholder: '/scratch/brlife/workdir', required: true },
    {
        field: 'io_hostname',
        label: 'I/O hostname (optional)',
        placeholder: 'data.cluster.example.edu',
        required: false,
    },
];

// A new AWS Batch resource starts with the classic editor's defaults (resourceedit.vue, new resource); its settings
// page, which opens after create, asks for the queue, bucket, job definition and credentials.
const NEW_AWS_CONFIG: IResource['aws_config'] = {
    region: 'us-east-1',
    batch_queue: '',
    s3_bucket: '',
    log_group: '',
    job_definition_name: '',
    default_vcpus: 2,
    default_memory: 4096,
    default_timeout: 3600,
};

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
    const [sshLogin, setSshLogin] = useState(EMPTY_SSH_LOGIN);
    const [sshLoginTouched, setSshLoginTouched] = useState(false);
    const [isGeneratingKey, setIsGeneratingKey] = useState(false);

    const navigate = useNavigate();
    const { auth } = useAuth();
    const { mutate: createResource, isPending } = useCreateResource();

    const isNameError = name.trim().length === 0;
    const isProjectsError = selectedGroupIds.length === 0;
    const isSshLoginError = resourceType === 'ssh' && (!sshLogin.hostname || !sshLogin.username || !sshLogin.workdir);
    const isBusy = isPending || isGeneratingKey;

    const handleClose = () => {
        setName('');
        setNameTouched(false);
        setResourceType('ssh');
        setSelectedGroupIds([]);
        setProjectsTouched(false);
        setActive(true);
        setSshLogin(EMPTY_SSH_LOGIN);
        setSshLoginTouched(false);
        onClose();
    };

    // Like the classic editor, a new SSH resource gets a fresh key pair; its settings page then shows the public key.
    const buildConfig = async (): Promise<IResource['config']> => {
        if (resourceType !== 'ssh') return { desc: '', services: [] };
        const keyPair = await generateSshKeyPair();
        return {
            desc: '',
            services: [],
            hostname: sshLogin.hostname,
            username: sshLogin.username,
            workdir: sshLogin.workdir,
            ...(sshLogin.io_hostname ? { io_hostname: sshLogin.io_hostname } : {}),
            ssh_public: keyPair.publicKey,
            enc_ssh_private: keyPair.privateKey,
        };
    };

    const handleCreateResource = async (event?: FormEvent) => {
        event?.preventDefault();
        setNameTouched(true);
        setProjectsTouched(true);
        setSshLoginTouched(true);
        if (isNameError || isProjectsError || isSshLoginError || isBusy) return;

        let config: IResource['config'];
        setIsGeneratingKey(true);
        try {
            config = await buildConfig();
        } catch {
            enqueueSnackbar('Could not generate an SSH key pair in this browser.', { variant: 'error' });
            return;
        } finally {
            setIsGeneratingKey(false);
        }

        const sub = auth.payload.sub?.toString();
        createResource(
            {
                name: name.trim(),
                resource_type: resourceType,
                active,
                admins: sub ? [sub] : [],
                gids: selectedGroupIds,
                config,
                ...(resourceType === 'aws_batch' ? { aws_config: NEW_AWS_CONFIG } : {}),
            },
            {
                onSuccess: (newResource) => {
                    enqueueSnackbar(
                        resourceType === 'ssh'
                            ? 'Resource created. Add its public key to ~/.ssh/authorized_keys on the cluster.'
                            : 'Resource created. Fill in its AWS Batch settings.',
                        { variant: 'success' }
                    );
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
        <BaseModal
            open={isOpen}
            onClose={handleClose}
            title="Create New Resource"
            component="form"
            onSubmit={(event: FormEvent) => void handleCreateResource(event)}
            body={
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <FormControl size="small">
                        <Typography>Resource Type</Typography>
                        <Typography variant="caption" color="text.secondary">
                            Cannot be changed after creation.
                        </Typography>
                        <RadioGroup
                            value={resourceType}
                            onChange={(event) => setResourceType(event.target.value as ResourceType)}
                        >
                            <FormControlLabel
                                value="ssh"
                                control={<Radio disabled={isBusy} />}
                                label="SSH (traditional HPC)"
                            />
                            <FormControlLabel
                                value="aws_batch"
                                control={<Radio disabled={isBusy} />}
                                label="AWS Batch"
                            />
                        </RadioGroup>
                    </FormControl>

                    <Box>
                        <Typography gutterBottom>Resource Name *</Typography>
                        <TextField
                            value={name}
                            onChange={(event) => {
                                setNameTouched(true);
                                setName(event.target.value);
                            }}
                            error={isNameError && nameTouched}
                            helperText={isNameError && nameTouched ? 'Resource name is required' : ''}
                            fullWidth
                            placeholder="My new resource"
                            disabled={isBusy}
                        />
                    </Box>

                    {resourceType === 'ssh' && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            <Box>
                                <Typography>Login node</Typography>
                                <Typography variant="caption" color="text.secondary">
                                    Brainlife logs in here over SSH. A key pair is generated for you; add its public key
                                    to ~/.ssh/authorized_keys on the cluster from the resource settings.
                                </Typography>
                            </Box>
                            {SSH_LOGIN_FIELDS.map(({ field, label, placeholder, required }) => {
                                const isFieldError = required && sshLoginTouched && !sshLogin[field];
                                return (
                                    <TextField
                                        key={field}
                                        label={label}
                                        required={required}
                                        value={sshLogin[field]}
                                        onChange={(event) => {
                                            const value = event.target.value;
                                            setSshLogin((current) => ({
                                                ...current,
                                                [field]: field === 'io_hostname' ? value : value.trim(),
                                            }));
                                        }}
                                        error={isFieldError}
                                        helperText={isFieldError ? `${label} is required` : ''}
                                        placeholder={placeholder}
                                        fullWidth
                                        disabled={isBusy}
                                    />
                                );
                            })}
                        </Box>
                    )}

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
                            disabled={isBusy}
                            error={isProjectsError && projectsTouched}
                            errorText="Please select at least one project"
                        />
                    </FormControl>

                    <EditFormCheckboxField
                        label="Active"
                        description="Uncheck this to temporarily disable this resource"
                        checked={active}
                        onChange={setActive}
                        disabled={isBusy}
                    />
                </Box>
            }
            actions={
                <>
                    <Button onClick={handleClose} disabled={isBusy} size="small">
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isNameError || isProjectsError || isSshLoginError}
                        loading={isBusy}
                        size="small"
                        variant="contained"
                        color="primary"
                    >
                        Create Resource
                    </Button>
                </>
            }
        />
    );
}

export default NewResourceModal;
