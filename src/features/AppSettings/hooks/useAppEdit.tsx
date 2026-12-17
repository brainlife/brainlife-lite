import { useAuth } from '@/app/AuthContext';
import {
    convertAppToEditDraft,
    createNewAppEditDraft,
    serializeEditDraft,
    validateEditDraft,
} from '@/domains/app/AppEditDraft.helpers';
import { IAppEditConfigParam, IAppEditDraft, IAppEditInput, IAppEditOutput } from '@/domains/app/AppEditDraft.model';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import useUpdateAppById from '@/domains/app/useUpdateAppById';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    addMaintainerToDraft,
    DraftUpdater,
    removeMaintainerFromDraft,
    setAppField,
} from '@/features/AppSettings/AppSettings.helpers';
import useAppEditConfigParams from './useAppEditConfigParams';
import useAppEditInputs from './useAppEditInputs';
import useAppEditOutputs from './useAppEditOutputs';

export type AppEditApi = {
    draft: IAppEditDraft;
    updateAppField: <K extends keyof IApp>(field: K, value: IApp[K]) => void;
    addMaintainer: (userSub: string) => void;
    removeMaintainer: (userSub: string) => void;
    setProjects: (projectIds: string[]) => void;
    addConfigParam: (type: IAppEditConfigParam['type']) => void;
    updateConfigParam: (pid: number, updates: Partial<IAppEditConfigParam>) => void;
    removeConfigParam: (pid: number) => void;
    moveConfigParamUp: (pid: number) => void;
    moveConfigParamDown: (pid: number) => void;
    addInput: () => void;
    updateInput: (pid: number, updates: Partial<IAppEditInput>) => void;
    removeInput: (pid: number) => void;
    swapInputs: (firstPid: number, secondPid: number) => void;
    setInputDatatype: (pid: number, datatype: IDataType | null) => void;
    addInputFile: (inputPid: number, fileId?: string) => void;
    removeInputFile: (inputPid: number, fileIndex: number) => void;
    updateInputFile: (inputPid: number, fileIndex: number, updates: Partial<IAppEditInput['files'][number]>) => void;
    addOutput: () => void;
    updateOutput: (pid: number, updates: Partial<IAppEditOutput>) => void;
    removeOutput: (pid: number) => void;
    swapOutputs: (firstPid: number, secondPid: number) => void;
    handleCancel: () => void;
    handleSubmit: () => void;
    isSubmitting: boolean;
    isDirty: boolean;
};

type UseAppEditOptions = {
    isNew?: boolean;
};

function useAppEdit(app: IApp | undefined, options?: UseAppEditOptions): AppEditApi | null {
    const isNew = options?.isNew ?? false;
    const navigate = useNavigate();
    const { auth } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const { mutate: updateApp, isPending: isSubmitting } = useUpdateAppById(auth.payload.sub?.toString());
    const [draft, setDraft] = useState<IAppEditDraft | null>(() => {
        if (isNew) return createNewAppEditDraft();
        return app ? convertAppToEditDraft(app) : null;
    });
    const [isDirty, setIsDirty] = useState(false);

    const draftKey = `${isNew}:${app?._id ?? ''}`;
    const [syncedDraftKey, setSyncedDraftKey] = useState(draftKey);
    if ((isNew || app) && draftKey !== syncedDraftKey) {
        setSyncedDraftKey(draftKey);
        setDraft(app && !isNew ? convertAppToEditDraft(app) : createNewAppEditDraft());
        setIsDirty(false);
    }

    const updateDraft = useCallback((updater: DraftUpdater) => {
        setIsDirty(true);
        setDraft((current) => (current ? updater(current) : current));
    }, []);

    const updateAppField = useCallback<AppEditApi['updateAppField']>(
        (field, value) => updateDraft((current) => setAppField(current, field, value)),
        [updateDraft]
    );

    const addMaintainer = useCallback(
        (userSub: string) => updateDraft((current) => addMaintainerToDraft(current, userSub)),
        [updateDraft]
    );

    const removeMaintainer = useCallback(
        (userSub: string) => updateDraft((current) => removeMaintainerFromDraft(current, userSub)),
        [updateDraft]
    );

    const setProjects = useCallback(
        (projectIds: string[]) => {
            updateAppField('projects', projectIds);
        },
        [updateAppField]
    );

    const configParamActions = useAppEditConfigParams(updateDraft);
    const inputActions = useAppEditInputs(updateDraft);
    const outputActions = useAppEditOutputs(updateDraft);

    const handleCancel = useCallback(() => {
        navigate(-1);
    }, [navigate]);

    const handleSubmit = useCallback(() => {
        if (!draft) return;
        const validation = validateEditDraft(draft, datatypesMap || new Map());
        if (!validation.ok) {
            enqueueSnackbar({ variant: 'error', message: validation.error });
            return;
        }

        const payload = serializeEditDraft(draft);
        updateApp(payload, {
            onSuccess: () => {
                enqueueSnackbar({ variant: 'success', message: 'App updated successfully' });
                setIsDirty(false);
            },
            onError: () => {
                enqueueSnackbar({ variant: 'error', message: 'There was an error updating this app' });
            },
        });
    }, [datatypesMap, draft, enqueueSnackbar, updateApp]);

    if (!draft) return null;

    return {
        draft,
        updateAppField,
        addMaintainer,
        removeMaintainer,
        setProjects,
        ...configParamActions,
        ...inputActions,
        ...outputActions,
        handleCancel,
        handleSubmit,
        isSubmitting,
        isDirty,
    };
}

export default useAppEdit;
