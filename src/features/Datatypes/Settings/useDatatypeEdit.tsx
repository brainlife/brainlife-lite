import {
    DatatypeEditDraft,
    DatatypeFileDraft,
    DatatypeTagDraft,
    toDatatypeEditDraft,
    toDatatypeUpdateBody,
    validateDatatypeEditDraft,
} from '@/features/Datatypes/Settings/DatatypeSettings.helpers';
import useUpdateDatatype from '@/domains/datatype/useUpdateDatatype';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { useSnackbar } from 'notistack';
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export type DatatypeEditApi = {
    draft: DatatypeEditDraft;
    updateDraft: (updates: Partial<DatatypeEditDraft>) => void;
    addFile: () => void;
    updateFile: (index: number, updates: Partial<DatatypeFileDraft>) => void;
    removeFile: (index: number) => void;
    addTag: () => void;
    updateTag: (index: number, updates: Partial<DatatypeTagDraft>) => void;
    removeTag: (index: number) => void;
    setVisualizerSelected: (uiId: string, selected: boolean) => void;
    addSamples: (datasetIds: string[]) => void;
    removeSample: (datasetId: string) => void;
    handleCancel: () => void;
    handleSubmit: () => void;
    isSubmitting: boolean;
    isDirty: boolean;
};

function useDatatypeEdit(datatype: IDataType | undefined): DatatypeEditApi | null {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: updateDatatype, isPending: isSubmitting } = useUpdateDatatype();
    const [draft, setDraft] = useState<DatatypeEditDraft | null>(null);
    const [isDirty, setIsDirty] = useState(false);

    // Reset only when the saved datatype changes, not on every refetch of the same version.
    const savedVersion = datatype?._id ? `${datatype._id}\0${datatype.__v}` : undefined;
    const [prevSavedVersion, setPrevSavedVersion] = useState<string>();
    if (datatype && savedVersion && savedVersion !== prevSavedVersion) {
        setPrevSavedVersion(savedVersion);
        const next = toDatatypeEditDraft(datatype);
        if (next) {
            setDraft(next);
            setIsDirty(false);
        }
    }

    const updateDraft = useCallback((updates: Partial<DatatypeEditDraft>) => {
        setIsDirty(true);
        setDraft((current) => (current ? { ...current, ...updates } : current));
    }, []);

    const addFile = useCallback(() => {
        setIsDirty(true);
        setDraft((current) =>
            current
                ? {
                      ...current,
                      files: [...current.files, { id: '', desc: '', required: true, kind: 'file', name: '' }],
                  }
                : current
        );
    }, []);

    const updateFile = useCallback((index: number, updates: Partial<DatatypeFileDraft>) => {
        setIsDirty(true);
        setDraft((current) => {
            if (!current) return current;
            const files = current.files.map((file, fileIndex) =>
                fileIndex === index ? { ...file, ...updates } : file
            );
            return { ...current, files };
        });
    }, []);

    const removeFile = useCallback((index: number) => {
        setIsDirty(true);
        setDraft((current) =>
            current ? { ...current, files: current.files.filter((_, fileIndex) => fileIndex !== index) } : current
        );
    }, []);

    const addTag = useCallback(() => {
        setIsDirty(true);
        setDraft((current) =>
            current
                ? { ...current, datatype_tags: [...current.datatype_tags, { datatype_tag: '', desc: '' }] }
                : current
        );
    }, []);

    const updateTag = useCallback((index: number, updates: Partial<DatatypeTagDraft>) => {
        setIsDirty(true);
        setDraft((current) => {
            if (!current) return current;
            const datatype_tags = current.datatype_tags.map((tag, tagIndex) =>
                tagIndex === index ? { ...tag, ...updates } : tag
            );
            return { ...current, datatype_tags };
        });
    }, []);

    const removeTag = useCallback((index: number) => {
        setIsDirty(true);
        setDraft((current) =>
            current
                ? { ...current, datatype_tags: current.datatype_tags.filter((_, tagIndex) => tagIndex !== index) }
                : current
        );
    }, []);

    const setVisualizerSelected = useCallback((uiId: string, selected: boolean) => {
        setIsDirty(true);
        setDraft((current) => {
            if (!current) return current;
            const uis = selected
                ? current.uis.includes(uiId)
                    ? current.uis
                    : [...current.uis, uiId]
                : current.uis.filter((id) => id !== uiId);
            return { ...current, uis };
        });
    }, []);

    const addSamples = useCallback((datasetIds: string[]) => {
        setDraft((current) => {
            if (!current) return current;
            const samples = [...current.samples];
            for (const datasetId of datasetIds) {
                if (datasetId && !samples.includes(datasetId)) samples.push(datasetId);
            }
            if (samples.length === current.samples.length) return current;
            return { ...current, samples };
        });
        setIsDirty(true);
    }, []);

    const removeSample = useCallback((datasetId: string) => {
        setIsDirty(true);
        setDraft((current) =>
            current ? { ...current, samples: current.samples.filter((id) => id !== datasetId) } : current
        );
    }, []);

    const handleCancel = useCallback(() => {
        if (!datatype?._id) return;
        navigate(`/datatypes/${datatype._id}`);
    }, [datatype?._id, navigate]);

    const handleSubmit = useCallback(() => {
        if (!draft) return;
        const error = validateDatatypeEditDraft(draft);
        if (error) {
            enqueueSnackbar({ variant: 'error', message: error });
            return;
        }

        updateDatatype(
            { id: draft._id, datatype: toDatatypeUpdateBody(draft) },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Datatype updated' });
                    setIsDirty(false);
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error updating this datatype' });
                },
            }
        );
    }, [draft, enqueueSnackbar, updateDatatype]);

    if (!draft) return null;

    return {
        draft,
        updateDraft,
        addFile,
        updateFile,
        removeFile,
        addTag,
        updateTag,
        removeTag,
        setVisualizerSelected,
        addSamples,
        removeSample,
        handleCancel,
        handleSubmit,
        isSubmitting,
        isDirty,
    };
}

export default useDatatypeEdit;
