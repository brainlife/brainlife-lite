import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import { IResource } from '@/models/Resource.model';
import { Box, Button, FormHelperText, FormLabel, Stack, TextField, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useId, useState } from 'react';
import { generateSshKeyPair } from './ResourceSettingsSsh.helpers';

type PrivateKeyMode = 'saved' | 'replace' | 'generated';

function ResourceSettingsSsh({
    draft,
    onUpdateField,
    onUpdateConfig,
}: {
    draft: IResource;
    onUpdateField: <K extends keyof IResource>(field: K, value: IResource[K]) => void;
    onUpdateConfig: (updates: Partial<NonNullable<IResource['config']>>) => void;
}) {
    const { enqueueSnackbar } = useSnackbar();
    const citationId = useId();
    const usernameId = useId();
    const hostnameId = useId();
    const ioHostnameId = useId();
    const workdirId = useId();
    const publicKeyId = useId();
    const privateKeyId = useId();
    const [savedPublicKey] = useState(draft.config?.ssh_public);
    const [wasPrivateKeySaved] = useState(() => draft.config?.enc_ssh_private === true);
    const [privateKeyMode, setPrivateKeyMode] = useState<PrivateKeyMode>(wasPrivateKeySaved ? 'saved' : 'replace');
    const [privateKeyText, setPrivateKeyText] = useState('');
    const [isGeneratingKeyPair, setIsGeneratingKeyPair] = useState(false);

    const handleReplacePrivateKeyClick = () => setPrivateKeyMode('replace');

    const handleReplacePrivateKeyCancel = () => {
        setPrivateKeyText('');
        setPrivateKeyMode('saved');
        onUpdateConfig({ enc_ssh_private: true });
    };

    // An empty box keeps the saved key rather than overwriting it with nothing.
    const handlePrivateKeyChange = (text: string) => {
        setPrivateKeyText(text);
        onUpdateConfig({ enc_ssh_private: text.trim() ? text : wasPrivateKeySaved ? true : undefined });
    };

    const handleKeyPairGenerate = async () => {
        setIsGeneratingKeyPair(true);
        try {
            const { publicKey, privateKey } = await generateSshKeyPair();
            onUpdateConfig({ ssh_public: publicKey, enc_ssh_private: privateKey });
            setPrivateKeyText('');
            setPrivateKeyMode('generated');
        } catch {
            enqueueSnackbar({ variant: 'error', message: 'There was an error generating the SSH keypair' });
        } finally {
            setIsGeneratingKeyPair(false);
        }
    };

    const handleKeyPairUndo = () => {
        onUpdateConfig({ ssh_public: savedPublicKey, enc_ssh_private: wasPrivateKeySaved ? true : undefined });
        setPrivateKeyMode(wasPrivateKeySaved ? 'saved' : 'replace');
    };

    return (
        <>
            <EditFormSection
                title="Login node"
                description="How Brainlife connects to this resource."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <FormLabel htmlFor={citationId}>Citation</FormLabel>
                    <TextField
                        id={citationId}
                        fullWidth
                        size="medium"
                        multiline
                        minRows={3}
                        value={draft.citation || ''}
                        onChange={(event) => onUpdateField('citation', event.target.value)}
                        helperText="Citation (in BibTeX format) used to acknowledge the use of this resource."
                    />
                    <FormLabel htmlFor={usernameId} required>
                        Username
                    </FormLabel>
                    <TextField
                        id={usernameId}
                        fullWidth
                        size="medium"
                        required
                        value={draft.config?.username || ''}
                        onChange={(event) => onUpdateConfig({ username: event.target.value })}
                    />
                    <FormLabel htmlFor={hostnameId} required>
                        Hostname
                    </FormLabel>
                    <TextField
                        id={hostnameId}
                        fullWidth
                        size="medium"
                        required
                        value={draft.config?.hostname || ''}
                        onChange={(event) => onUpdateConfig({ hostname: event.target.value })}
                        helperText="Login node used to access this resource."
                    />
                    <FormLabel htmlFor={ioHostnameId}>I/O hostname</FormLabel>
                    <TextField
                        id={ioHostnameId}
                        fullWidth
                        size="medium"
                        value={draft.config?.io_hostname || ''}
                        onChange={(event) => onUpdateConfig({ io_hostname: event.target.value })}
                        helperText="Optional hostname used to transfer data in and out of this resource."
                    />
                    <FormLabel htmlFor={workdirId} required>
                        Workdir
                    </FormLabel>
                    <TextField
                        id={workdirId}
                        fullWidth
                        size="medium"
                        required
                        value={draft.config?.workdir || ''}
                        onChange={(event) => onUpdateConfig({ workdir: event.target.value })}
                        helperText="Shared directory that hosts instance and task directories."
                    />
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="SSH key"
                description="The keypair Brainlife uses to log in to this resource."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <Box>
                        <FormLabel htmlFor={publicKeyId}>Public key</FormLabel>
                        <FormHelperText sx={{ mx: 0, lineHeight: 'normal' }}>
                            Store this key in ~/.ssh/authorized_keys on this resource.
                        </FormHelperText>
                    </Box>
                    <TextField
                        id={publicKeyId}
                        fullWidth
                        size="medium"
                        multiline
                        minRows={4}
                        value={draft.config?.ssh_public || ''}
                        onChange={(event) => onUpdateConfig({ ssh_public: event.target.value })}
                    />
                    <Box>
                        <FormLabel htmlFor={privateKeyId}>Private key</FormLabel>
                        <FormHelperText sx={{ mx: 0, lineHeight: 'normal' }}>
                            Brainlife stores this key and never shows it again.
                        </FormHelperText>
                    </Box>
                    <Stack spacing={1} alignItems="flex-start">
                        {privateKeyMode === 'saved' && (
                            <>
                                <Typography variant="body2">Saved</Typography>
                                <Button size="small" onClick={handleReplacePrivateKeyClick}>
                                    Replace
                                </Button>
                            </>
                        )}
                        {privateKeyMode === 'replace' && (
                            <>
                                <TextField
                                    id={privateKeyId}
                                    fullWidth
                                    size="medium"
                                    multiline
                                    minRows={3}
                                    value={privateKeyText}
                                    onChange={(event) => handlePrivateKeyChange(event.target.value)}
                                    placeholder="Paste a private key"
                                />
                                {wasPrivateKeySaved && (
                                    <Button size="small" onClick={handleReplacePrivateKeyCancel}>
                                        Cancel
                                    </Button>
                                )}
                            </>
                        )}
                        {privateKeyMode === 'generated' && (
                            <>
                                <Typography variant="body2">
                                    A new private key was generated. Save changes to store it.
                                </Typography>
                                <Button size="small" onClick={handleKeyPairUndo}>
                                    Undo
                                </Button>
                            </>
                        )}
                        <Button
                            size="small"
                            variant="outlined"
                            onClick={handleKeyPairGenerate}
                            disabled={isGeneratingKeyPair}
                        >
                            Issue new keypair
                        </Button>
                    </Stack>
                </PageSection>
            </EditFormSection>
        </>
    );
}

export default ResourceSettingsSsh;
