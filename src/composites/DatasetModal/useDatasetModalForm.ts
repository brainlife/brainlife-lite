import type { IDatasetDetail } from '@/domains/dataset/datasetQueries';
import useUpdateDatasetById from '@/domains/dataset/useUpdateDatasetById';
import { enqueueSnackbar } from 'notistack';
import { useCallback, useState } from 'react';
import { buildDatasetForm, buildDatasetMetaForSave, type IDatasetForm } from './DatasetModal.helpers';

function useDatasetModalForm(dataset: IDatasetDetail | null | undefined, projectId: string | undefined) {
    const [isValidJSON, setIsValidJSON] = useState(true);
    const [isDirty, setIsDirty] = useState(false);
    const [datasetForm, setDatasetForm] = useState<IDatasetForm>(() => buildDatasetForm(dataset));
    const [formDataset, setFormDataset] = useState(dataset);
    const { mutate, isPending: isSaving } = useUpdateDatasetById();

    const handleInitializeForm = useCallback(() => {
        setIsValidJSON(true);
        setIsDirty(false);
        setDatasetForm(buildDatasetForm(dataset));
    }, [dataset]);

    if (dataset !== formDataset) {
        setFormDataset(dataset);
        handleInitializeForm();
    }

    const handleFieldChange = (changes: Partial<IDatasetForm>) => {
        setIsDirty(true);
        setDatasetForm((prev) => ({ ...prev, ...changes }));
    };

    const handleSave = () => {
        if (!dataset?._id || !projectId) return;

        try {
            const meta = buildDatasetMetaForSave(datasetForm);

            mutate(
                {
                    dataset: {
                        _id: dataset._id,
                        meta: meta,
                        tags: datasetForm.annotations,
                        desc: datasetForm.description,
                    },
                    projectId: projectId,
                },
                {
                    onSuccess: () => {
                        enqueueSnackbar('Updated dataset', { variant: 'success' });
                        handleInitializeForm();
                    },
                    onError: () => {
                        enqueueSnackbar('There was an error', { variant: 'error' });
                    },
                }
            );
        } catch {
            enqueueSnackbar('There was an error', { variant: 'error' });
        }
    };

    return {
        datasetForm,
        isDirty,
        isValidJSON,
        isSaving,
        handleSubjectChange: (subject: string) => handleFieldChange({ subject }),
        handleSessionChange: (session: string) => handleFieldChange({ session }),
        handleAnnotationsChange: (annotations: string[]) => handleFieldChange({ annotations }),
        handleDescriptionChange: (description: string) => handleFieldChange({ description }),
        handleMetaChange: (meta: string | undefined) =>
            handleFieldChange({ metaWithoutSubjectOrSession: meta ?? '{}' }),
        handleJSONValidate: setIsValidJSON,
        handleSave,
        handleReset: handleInitializeForm,
    };
}

export default useDatasetModalForm;
