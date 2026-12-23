import ConfirmationDialog from '@/ui/ConfirmationDialog';
import CopyButton from '@/ui/CopyButton/CopyButton';
import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import { IResource } from '@/domains/resource/Resource.model';
import { generateSshKeyPair } from '@/lib/generateSshKeyPair';
import {
    Alert,
    Box,
    Button,
    FormHelperText,
    FormLabel,
    InputAdornment,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { KeyRound } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useId, useState } from 'react';

type ResourceConfig = NonNullable<IResource['config']>;

const PRIVATE_KEY_PLACEHOLDER = '-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----';

// The private key is write-only: the API sends `true` when one is stored, and this screen never shows a stored or
// generated key. Only what the user pastes is shown back to them.
function PrivateKeyField({
    privateKey,
    isGenerated,
    isReplacingSavedKey,
    inputId,
    onReplaceStart,
    onReplaceCancel,
    onPrivateKeyChange,
}: {
    privateKey: ResourceConfig['enc_ssh_private'];
    isGenerated: boolean;
    isReplacingSavedKey: boolean;
    inputId: string;
    onReplaceStart: () => void;
    onReplaceCancel: () => void;
    onPrivateKeyChange: (privateKey: string) => void;
}) {
    if (privateKey === true && !isReplacingSavedKey) {
        return (
            <Stack direction="row" spacing={2} alignItems="center">
                <Typography variant="body2">Saved</Typography>
                <Button size="small" variant="outlined" onClick={onReplaceStart}>
                    Replace
                </Button>
            </Stack>
        );
    }

    if (isGenerated && typeof privateKey === 'string') {
        return (
            <Alert severity="info">
                A new private key was generated. Click Save Changes to store it, then add the public key above to
                ~/.ssh/authorized_keys on this resource.
            </Alert>
        );
    }

    return (
        <Stack spacing={1} alignItems="flex-start">
            <TextField
                id={inputId}
                fullWidth
                multiline
                minRows={3}
                value={typeof privateKey === 'string' ? privateKey : ''}
                onChange={(event) => onPrivateKeyChange(event.target.value)}
                placeholder={PRIVATE_KEY_PLACEHOLDER}
                autoComplete="off"
                slotProps={{ htmlInput: { spellCheck: false } }}
            />
            {isReplacingSavedKey && (
                <Button size="small" onClick={onReplaceCancel}>
                    Keep the saved key
                </Button>
            )}
        </Stack>
    );
}

function ResourceSettingsSshKey({
    config,
    onUpdateConfig,
}: {
    config: ResourceConfig;
    onUpdateConfig: (updates: Partial<ResourceConfig>) => void;
}) {
    const { enqueueSnackbar } = useSnackbar();
    const publicKeyId = useId();
    const privateKeyId = useId();
    const [isGenerating, setIsGenerating] = useState(false);
    const [confirmDialogIsOpen, setConfirmDialogIsOpen] = useState(false);
    const [privateKeyIsGenerated, setPrivateKeyIsGenerated] = useState(false);
    const [isReplacingSavedKey, setIsReplacingSavedKey] = useState(false);
    const hasKeyPair = Boolean(config.ssh_public || config.enc_ssh_private);

    const handleKeyPairGenerate = async () => {
        setIsGenerating(true);
        try {
            const keyPair = await generateSshKeyPair();
            setPrivateKeyIsGenerated(true);
            setIsReplacingSavedKey(false);
            onUpdateConfig({ ssh_public: keyPair.publicKey, enc_ssh_private: keyPair.privateKey });
        } catch {
            enqueueSnackbar({ variant: 'error', message: 'Could not generate a new key pair in this browser' });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleGenerateClick = () => {
        if (hasKeyPair) {
            setConfirmDialogIsOpen(true);
            return;
        }
        void handleKeyPairGenerate();
    };

    const handleGenerateConfirm = (confirmed: boolean) => {
        setConfirmDialogIsOpen(false);
        if (confirmed) void handleKeyPairGenerate();
    };

    const handlePrivateKeyChange = (privateKey: string) => {
        setPrivateKeyIsGenerated(false);
        // Clearing the field while replacing a saved key keeps the saved key, as `true` tells the API to.
        onUpdateConfig({ enc_ssh_private: privateKey === '' && isReplacingSavedKey ? true : privateKey });
    };

    const handleReplaceCancel = () => {
        setIsReplacingSavedKey(false);
        onUpdateConfig({ enc_ssh_private: true });
    };

    return (
        <EditFormSection
            title="SSH key"
            description="The key pair brainlife uses to log in to this resource."
            showDivider={false}
        >
            <PageSection layout="dualColumn">
                <Box>
                    <FormLabel htmlFor={publicKeyId}>Public key</FormLabel>
                    <FormHelperText sx={{ mx: 0, lineHeight: 'normal' }}>
                        Store this public key in ~/.ssh/authorized_keys on this resource.
                    </FormHelperText>
                </Box>
                <TextField
                    id={publicKeyId}
                    fullWidth
                    multiline
                    minRows={4}
                    value={config.ssh_public ?? ''}
                    onChange={(event) => onUpdateConfig({ ssh_public: event.target.value })}
                    placeholder="No public key yet. Generate a key pair below."
                    slotProps={{
                        htmlInput: { spellCheck: false },
                        input: {
                            endAdornment: config.ssh_public ? (
                                <InputAdornment position="end" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                                    <CopyButton textToCopy={config.ssh_public} tooltip="Copy public key" size="small" />
                                </InputAdornment>
                            ) : undefined,
                        },
                    }}
                />

                <Box>
                    <FormLabel htmlFor={privateKeyId}>Private key</FormLabel>
                    <FormHelperText sx={{ mx: 0, lineHeight: 'normal' }}>
                        Brainlife uses this key to log in. It is stored encrypted and never shown.
                    </FormHelperText>
                </Box>
                <PrivateKeyField
                    privateKey={config.enc_ssh_private}
                    isGenerated={privateKeyIsGenerated}
                    isReplacingSavedKey={isReplacingSavedKey}
                    inputId={privateKeyId}
                    onReplaceStart={() => setIsReplacingSavedKey(true)}
                    onReplaceCancel={handleReplaceCancel}
                    onPrivateKeyChange={handlePrivateKeyChange}
                />

                <FormLabel>New key pair</FormLabel>
                <Box>
                    <ConfirmationDialog
                        isOpen={confirmDialogIsOpen}
                        onClose={handleGenerateConfirm}
                        title="Replace the SSH key pair?"
                        modalContent="The new key pair replaces the current one when you save. Brainlife cannot reach this resource until the new public key is in ~/.ssh/authorized_keys there."
                        okButtonText="Generate new key pair"
                    />
                    <Button
                        variant="outlined"
                        startIcon={<KeyRound size={16} />}
                        loading={isGenerating}
                        onClick={handleGenerateClick}
                    >
                        Generate new key pair
                    </Button>
                </Box>
            </PageSection>
        </EditFormSection>
    );
}

export default ResourceSettingsSshKey;
