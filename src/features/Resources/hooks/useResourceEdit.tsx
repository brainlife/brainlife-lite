import useUpdateResource from '@/domains/resource/useUpdateResource';
import { IResource } from '@/domains/resource/Resource.model';
import { useSnackbar } from 'notistack';
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';

type ResourceService = NonNullable<NonNullable<IResource['config']>['services']>[number];

export type ResourceEditApi = {
    draft: IResource;
    updateField: <K extends keyof IResource>(field: K, value: IResource[K]) => void;
    updateConfig: (updates: Partial<NonNullable<IResource['config']>>) => void;
    addService: (service?: Partial<ResourceService>) => void;
    removeService: (index: number) => void;
    updateService: (index: number, updates: Partial<ResourceService>) => void;
    handleCancel: () => void;
    handleSubmit: () => void;
    isSubmitting: boolean;
    isDirty: boolean;
    setEnvsHasError: (hasError: boolean) => void;
};

function useResourceEdit(resource: IResource | undefined): ResourceEditApi | null {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: updateResource, isPending: isSubmitting } = useUpdateResource();
    const [draft, setDraft] = useState<IResource | null>(resource ?? null);
    const [isDirty, setIsDirty] = useState(false);
    const [envsHasError, setEnvsHasError] = useState(false);

    const draftKey = resource ? `${resource._id}:${resource.__v}` : null;
    const [syncedDraftKey, setSyncedDraftKey] = useState(draftKey);
    if (resource && draftKey !== syncedDraftKey) {
        setSyncedDraftKey(draftKey);
        setDraft(resource);
        setIsDirty(false);
        setEnvsHasError(false);
    }

    const updateField = useCallback(<K extends keyof IResource>(field: K, value: IResource[K]) => {
        setIsDirty(true);
        setDraft((current) => (current ? { ...current, [field]: value } : current));
    }, []);

    const updateConfig = useCallback((updates: Partial<NonNullable<IResource['config']>>) => {
        setIsDirty(true);
        setDraft((current) => (current ? { ...current, config: { ...current.config, ...updates } } : current));
    }, []);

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
        if (envsHasError) {
            enqueueSnackbar({ variant: 'error', message: 'ENV must be a valid JSON object' });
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

        if (
            draft.resource_type !== 'aws_batch' &&
            (!draft.config?.hostname || !draft.config?.username || !draft.config?.workdir)
        ) {
            enqueueSnackbar({ variant: 'error', message: 'Please enter the hostname, username and workdir' });
            return;
        }

        updateResource(
            { ...draft, name: draft.name.trim() },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Resource updated successfully' });
                    setIsDirty(false);
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error updating this resource' });
                },
            }
        );
    }, [draft, enqueueSnackbar, envsHasError, updateResource]);

    if (!draft) return null;

    return {
        draft,
        updateField,
        updateConfig,
        addService,
        removeService,
        updateService,
        handleCancel,
        handleSubmit,
        isSubmitting,
        isDirty,
        setEnvsHasError,
    };
}

export default useResourceEdit;
