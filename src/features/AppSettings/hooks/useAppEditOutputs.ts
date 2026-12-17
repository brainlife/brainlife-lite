import {
    addOutputToDraft,
    DraftUpdater,
    removeOutputFromDraft,
    swapOutputsInDraft,
    updateOutputInDraft,
} from '@/features/AppSettings/AppSettings.helpers';
import { IAppEditOutput } from '@/domains/app/AppEditDraft.model';
import { useCallback } from 'react';

function useAppEditOutputs(updateDraft: (updater: DraftUpdater) => void) {
    const addOutput = useCallback(() => updateDraft(addOutputToDraft), [updateDraft]);

    const updateOutput = useCallback(
        (pid: number, updates: Partial<IAppEditOutput>) =>
            updateDraft((current) => updateOutputInDraft(current, pid, updates)),
        [updateDraft]
    );

    const removeOutput = useCallback(
        (pid: number) => updateDraft((current) => removeOutputFromDraft(current, pid)),
        [updateDraft]
    );

    const swapOutputs = useCallback(
        (firstPid: number, secondPid: number) =>
            updateDraft((current) => swapOutputsInDraft(current, firstPid, secondPid)),
        [updateDraft]
    );

    return { addOutput, updateOutput, removeOutput, swapOutputs };
}

export default useAppEditOutputs;
