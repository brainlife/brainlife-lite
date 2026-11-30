import useUpdateResource from '@/hooks/useUpdateResource';
import { IResource } from '@/models/Resource.model';
import { useSnackbar } from 'notistack';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMissingConfigError, parseResourceEnv } from './useResourceEdit.helpers';

type ResourceService = NonNullable<NonNullable<IResource['config']>['services']>[number];

type AwsCredentialsEntry = { isReplacing: boolean; accessKeyId: string; secretAccessKey: string };

const EMPTY_AWS_CREDENTIALS: AwsCredentialsEntry = { isReplacing: false, accessKeyId: '', secretAccessKey: '' };

const formatEnvs = (envs: IResource['envs']) => (envs && Object.keys(envs).length ? JSON.stringify(envs, null, 4) : '');

export type ResourceEditApi = {
    draft: IResource;
    saveCount: number;
    envsText: string;
    envsError: string | undefined;
    awsCredentials: AwsCredentialsEntry;
    updateEnvsText: (text: string) => void;
    updateAwsConfig: (updates: Partial<NonNullable<IResource['aws_config']>>) => void;
    startReplacingAwsCredentials: () => void;
    cancelReplacingAwsCredentials: () => void;
    updateAwsCredentials: (updates: Partial<Pick<AwsCredentialsEntry, 'accessKeyId' | 'secretAccessKey'>>) => void;
    updateField: <K extends keyof IResource>(field: K, value: IResource[K]) => void;
    updateConfig: (updates: Partial<NonNullable<IResource['config']>>) => void;
    addService: (service?: Partial<ResourceService>) => void;
    removeService: (index: number) => void;
    updateService: (index: number, updates: Partial<ResourceService>) => void;
    handleCancel: () => void;
    handleSubmit: () => void;
    isSubmitting: boolean;
    isDirty: boolean;
};

function useResourceEdit(resource: IResource | undefined): ResourceEditApi | null {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: updateResource, isPending: isSubmitting } = useUpdateResource();
    const [draft, setDraft] = useState<IResource | null>(null);
    const [isDirty, setIsDirty] = useState(false);
    const [envsText, setEnvsText] = useState('');
    const [awsCredentials, setAwsCredentials] = useState(EMPTY_AWS_CREDENTIALS);
    const [saveCount, setSaveCount] = useState(0);
    const envsError = useMemo(() => parseResourceEnv(envsText).error, [envsText]);

    useEffect(() => {
        if (resource) {
            setDraft(resource);
            setEnvsText(formatEnvs(resource.envs));
            setAwsCredentials(EMPTY_AWS_CREDENTIALS);
            setIsDirty(false);
        }
    }, [resource?._id, resource?.__v]); // prevent draft from being updated on refetch, only on update

    const updateField = useCallback(<K extends keyof IResource>(field: K, value: IResource[K]) => {
        setIsDirty(true);
        setDraft((current) => (current ? { ...current, [field]: value } : current));
    }, []);

    const updateConfig = useCallback((updates: Partial<NonNullable<IResource['config']>>) => {
        setIsDirty(true);
        setDraft((current) => (current ? { ...current, config: { ...current.config, ...updates } } : current));
    }, []);

    const updateAwsConfig = useCallback((updates: Partial<NonNullable<IResource['aws_config']>>) => {
        setIsDirty(true);
        setDraft((current) => (current ? { ...current, aws_config: { ...current.aws_config, ...updates } } : current));
    }, []);

    const updateEnvsText = useCallback((text: string) => {
        setIsDirty(true);
        setEnvsText(text);
    }, []);

    const startReplacingAwsCredentials = useCallback(() => {
        setIsDirty(true);
        setAwsCredentials({ ...EMPTY_AWS_CREDENTIALS, isReplacing: true });
    }, []);

    const cancelReplacingAwsCredentials = useCallback(() => {
        setAwsCredentials(EMPTY_AWS_CREDENTIALS);
    }, []);

    const updateAwsCredentials = useCallback(
        (updates: Partial<Pick<AwsCredentialsEntry, 'accessKeyId' | 'secretAccessKey'>>) => {
            setIsDirty(true);
            setAwsCredentials((current) => ({ ...current, ...updates }));
        },
        []
    );

    const addService = useCallback((service: Partial<ResourceService> = {}) => {
        setIsDirty(true);
        setDraft((current) => {
            if (!current) return current;
            const services = [...(current.config?.services ?? []), { name: '', score: 10, ...service }];
            return { ...current, config: { ...current.config, services } };
        });
    }, []);

    const removeService = useCallback((index: number) => {
        setIsDirty(true);
        setDraft((current) => {
            if (!current) return current;
            const services = (current.config?.services ?? []).filter((_, serviceIndex) => serviceIndex !== index);
            return { ...current, config: { ...current.config, services } };
        });
    }, []);

    const updateService = useCallback((index: number, updates: Partial<ResourceService>) => {
        setIsDirty(true);
        setDraft((current) => {
            if (!current) return current;
            const services = (current.config?.services ?? []).map((service, serviceIndex) =>
                serviceIndex === index ? { ...service, ...updates } : service
            );
            return { ...current, config: { ...current.config, services } };
        });
    }, []);

    const handleCancel = useCallback(() => {
        if (!resource) return;
        navigate(`/resources/${resource._id}`);
    }, [navigate, resource]);

    const handleSubmit = useCallback(() => {
        if (!draft) return;
        if (!draft.name.trim()) {
            enqueueSnackbar({ variant: 'error', message: 'Please enter a resource name' });
            return;
        }
        if (!draft.gids?.length) {
            enqueueSnackbar({ variant: 'error', message: 'Please select at least one project to use this resource' });
            return;
        }

        if (!draft.admins?.length) {
            enqueueSnackbar({ variant: 'error', message: 'Please select at least one admin to edit this resource' });
            return;
        }

        const missingConfigError = getMissingConfigError(draft);
        if (missingConfigError) {
            enqueueSnackbar({ variant: 'error', message: missingConfigError });
            return;
        }

        const { envs, error: parseEnvError } = parseResourceEnv(envsText);
        if (parseEnvError) {
            enqueueSnackbar({ variant: 'error', message: parseEnvError });
            return;
        }

        const accessKeyId = awsCredentials.accessKeyId.trim();
        const secretAccessKey = awsCredentials.secretAccessKey.trim();
        const isEnteringAwsCredentials =
            draft.resource_type === 'aws_batch' && (awsCredentials.isReplacing || accessKeyId || secretAccessKey);
        if (isEnteringAwsCredentials && !(accessKeyId && secretAccessKey)) {
            enqueueSnackbar({
                variant: 'error',
                message: 'Please enter both the AWS access key ID and secret access key',
            });
            return;
        }

        updateResource(
            {
                ...draft,
                name: draft.name.trim(),
                envs,
                ...(isEnteringAwsCredentials && {
                    aws_config: { ...draft.aws_config, enc_credentials: { accessKeyId, secretAccessKey } },
                }),
            },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Resource updated successfully' });
                    // The saved response never contains secrets, so stop holding the ones just entered.
                    setDraft((current) =>
                        current && typeof current.config?.enc_ssh_private === 'string'
                            ? { ...current, config: { ...current.config, enc_ssh_private: true } }
                            : current
                    );
                    setAwsCredentials(EMPTY_AWS_CREDENTIALS);
                    setSaveCount((count) => count + 1);
                    setIsDirty(false);
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error updating this resource' });
                },
            }
        );
    }, [awsCredentials, draft, enqueueSnackbar, envsText, updateResource]);

    if (!draft) return null;

    return {
        draft,
        saveCount,
        envsText,
        envsError,
        awsCredentials,
        updateEnvsText,
        updateAwsConfig,
        startReplacingAwsCredentials,
        cancelReplacingAwsCredentials,
        updateAwsCredentials,
        updateField,
        updateConfig,
        addService,
        removeService,
        updateService,
        handleCancel,
        handleSubmit,
        isSubmitting,
        isDirty,
    };
}

export default useResourceEdit;
