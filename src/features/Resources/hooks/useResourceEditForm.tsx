import useUpdateResource from '@/hooks/useUpdateResource';
import { IResource } from '@/models/Resource.model';
import { useSnackbar } from 'notistack';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

type ResourceService = NonNullable<NonNullable<IResource['config']>['services']>[number];

export type ResourceEditFormApi = {
    draft: IResource;
    updateField: <K extends keyof IResource>(field: K, value: IResource[K]) => void;
    updateConfig: (updates: Partial<NonNullable<IResource['config']>>) => void;
    addService: (service?: Partial<ResourceService>) => void;
    removeService: (index: number) => void;
    updateService: (index: number, updates: Partial<ResourceService>) => void;
    handleCancel: () => void;
    handleSubmit: () => void;
    isSubmitting: boolean;
};

function useResourceEditForm(resource: IResource | undefined): ResourceEditFormApi | null {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: updateResource, isPending: isSubmitting } = useUpdateResource();
    const [draft, setDraft] = useState<IResource | null>(null);

    useEffect(() => {
        if (resource) setDraft(resource);
    }, [resource?._id]);

    const updateField = useCallback(<K extends keyof IResource>(field: K, value: IResource[K]) => {
        setDraft((current) => (current ? { ...current, [field]: value } : current));
    }, []);

    const updateConfig = useCallback((updates: Partial<NonNullable<IResource['config']>>) => {
        setDraft((current) => (current ? { ...current, config: { ...current.config, ...updates } } : current));
    }, []);

    const addService = useCallback((service: Partial<ResourceService> = {}) => {
        setDraft((current) => {
            if (!current) return current;
            const services = [...(current.config?.services ?? []), { name: '', score: 10, ...service }];
            return { ...current, config: { ...current.config, services } };
        });
    }, []);

    const removeService = useCallback((index: number) => {
        setDraft((current) => {
            if (!current) return current;
            const services = (current.config?.services ?? []).filter((_, serviceIndex) => serviceIndex !== index);
            return { ...current, config: { ...current.config, services } };
        });
    }, []);

    const updateService = useCallback((index: number, updates: Partial<ResourceService>) => {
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

        updateResource(
            { ...draft, name: draft.name.trim() },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Resource updated successfully' });
                    navigate(`/resources/${draft._id}`);
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error updating this resource' });
                },
            }
        );
    }, [draft, enqueueSnackbar, navigate, updateResource]);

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
    };
}

export default useResourceEditForm;
