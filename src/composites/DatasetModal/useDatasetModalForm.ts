import type { IDatasetDetail } from '@/domains/dataset/datasetQueries';
import useUpdateDatasetById from '@/domains/dataset/useUpdateDatasetById';
import { enqueueSnackbar } from 'notistack';
import { useCallback, useEffect, useState } from 'react';
import { buildDatasetForm, buildDatasetMetaForSave, emptyDatasetForm, type IDatasetForm } from './DatasetModal.helpers';

function useDatasetModalForm(dataset: IDatasetDetail | null | undefined, projectId: string | undefined) {
    const [isValidJSON, setIsValidJSON] = useState(true);
    const [isDirty, setIsDirty] = useState(false);
    const [datasetForm, setDatasetForm] = useState<IDatasetForm>(emptyDatasetForm);
    const { mutate, isPending: isSaving } = useUpdateDatasetById();

    const handleInitializeForm = useCallback(() => {
        setIsValidJSON(true);
        setIsDirty(false);
        setDatasetForm(buildDatasetForm(dataset));
    }, [dataset]);

    useEffect(() => {
        handleInitializeForm(); // this will be triggered whenever the data changes
    }, [handleInitializeForm]);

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
        onChangeSubject: (subject: string) => handleFieldChange({ subject }),
        onChangeSession: (session: string) => handleFieldChange({ session }),
        onChangeAnnotations: (annotations: string[]) => handleFieldChange({ annotations }),
        onChangeDescription: (description: string) => handleFieldChange({ description }),
        onChangeMeta: (meta: string | undefined) => handleFieldChange({ metaWithoutSubjectOrSession: meta ?? '{}' }),
        onValidateJSON: setIsValidJSON,
        onSave: handleSave,
        onReset: handleInitializeForm,
    };
}

export default useDatasetModalForm;
