import {
    addConfigParamToDraft,
    DraftUpdater,
    moveConfigParamInDraft,
    removeConfigParamFromDraft,
    updateConfigParamInDraft,
} from '@/features/AppSettings/AppSettings.helpers';
import { IAppEditConfigParam } from '@/domains/app/AppEditDraft.model';
import { useCallback } from 'react';

function useAppEditConfigParams(updateDraft: (updater: DraftUpdater) => void) {
    const addConfigParam = useCallback(
        (type: IAppEditConfigParam['type']) => updateDraft((current) => addConfigParamToDraft(current, type)),
        [updateDraft]
    );

    const updateConfigParam = useCallback(
        (pid: number, updates: Partial<IAppEditConfigParam>) =>
            updateDraft((current) => updateConfigParamInDraft(current, pid, updates)),
        [updateDraft]
    );

    const removeConfigParam = useCallback(
        (pid: number) => updateDraft((current) => removeConfigParamFromDraft(current, pid)),
        [updateDraft]
    );

    const moveConfigParamUp = useCallback(
        (pid: number) => updateDraft((current) => moveConfigParamInDraft(current, pid, 'up')),
        [updateDraft]
    );

    const moveConfigParamDown = useCallback(
        (pid: number) => updateDraft((current) => moveConfigParamInDraft(current, pid, 'down')),
        [updateDraft]
    );

    return { addConfigParam, updateConfigParam, removeConfigParam, moveConfigParamUp, moveConfigParamDown };
}

export default useAppEditConfigParams;
