import {
    addInputFileToDraft,
    addInputToDraft,
    DraftUpdater,
    removeInputFileFromDraft,
    removeInputFromDraft,
    setInputDatatypeInDraft,
    swapInputsInDraft,
    updateInputFileInDraft,
    updateInputInDraft,
} from '@/features/AppSettings/AppSettings.helpers';
import { IAppEditInput } from '@/domains/app/AppEditDraft.model';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { useCallback } from 'react';

function useAppEditInputs(updateDraft: (updater: DraftUpdater) => void) {
    const addInput = useCallback(() => updateDraft(addInputToDraft), [updateDraft]);

    const updateInput = useCallback(
        (pid: number, updates: Partial<IAppEditInput>) =>
            updateDraft((current) => updateInputInDraft(current, pid, updates)),
        [updateDraft]
    );

    const removeInput = useCallback(
        (pid: number) => updateDraft((current) => removeInputFromDraft(current, pid)),
        [updateDraft]
    );

    const swapInputs = useCallback(
        (firstPid: number, secondPid: number) =>
            updateDraft((current) => swapInputsInDraft(current, firstPid, secondPid)),
        [updateDraft]
    );

    const setInputDatatype = useCallback(
        (pid: number, datatype: IDataType | null) =>
            updateDraft((current) => setInputDatatypeInDraft(current, pid, datatype)),
        [updateDraft]
    );

    const addInputFile = useCallback(
        (inputPid: number, fileId?: string) => updateDraft((current) => addInputFileToDraft(current, inputPid, fileId)),
        [updateDraft]
    );

    const removeInputFile = useCallback(
        (inputPid: number, fileIndex: number) =>
            updateDraft((current) => removeInputFileFromDraft(current, inputPid, fileIndex)),
        [updateDraft]
    );

    const updateInputFile = useCallback(
        (inputPid: number, fileIndex: number, updates: Partial<IAppEditInput['files'][number]>) =>
            updateDraft((current) => updateInputFileInDraft(current, inputPid, fileIndex, updates)),
        [updateDraft]
    );

    return {
        addInput,
        updateInput,
        removeInput,
        swapInputs,
        setInputDatatype,
        addInputFile,
        removeInputFile,
        updateInputFile,
    };
}

export default useAppEditInputs;
