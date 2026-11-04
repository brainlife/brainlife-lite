import { Box } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { IBLEditableBase } from './BLEditable.models';
import BLEditableControls from './BLEditableControls';

function BLEditable<T>({
    valueToEdit,
    onChange,
    onSave,
    isLoading = false,
    CustomPreview,
    validationFunction,
    isTextArea = false,
    textAreaRows = 4,
    placeholder = '',
    preserveWhitespace = false,
    CustomBLEditableInput,
    CustomBLEditablePreview,
}: IBLEditableBase<T>) {
    const { enqueueSnackbar } = useSnackbar();
    const [isEditing, setIsEditing] = useState(false);
    const [originalVersion, setOriginalVersion] = useState<T>();
    const [validState, setValidState] = useState<{
        isValid: boolean;
        errorMessage: string;
    }>({
        isValid: true,
        errorMessage: '',
    });

    const handleSetEditingToTrue = () => {
        setIsEditing(true);
        setOriginalVersion(valueToEdit);
    };

    const handleSetEditingToFalse = () => {
        setIsEditing(false);
        setValidState({
            isValid: true,
            errorMessage: '',
        });
    };

    const handleCancel = () => {
        if (originalVersion) {
            onChange(originalVersion);
        }
        handleSetEditingToFalse();
    };

    const handleOnChange = (newVal: T) => {
        onChange(newVal);
        if (validationFunction) {
            setValidState(validationFunction(newVal));
        }
    };

    const handleSave = () => {
        if (!validState.isValid) {
            enqueueSnackbar({ variant: 'error', message: validState.errorMessage });
            return;
        }

        onSave(valueToEdit);
        setOriginalVersion(valueToEdit);
        handleSetEditingToFalse();
    };

    return (
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
                {isEditing ? (
                    <CustomBLEditableInput
                        value={valueToEdit}
                        onChange={handleOnChange}
                        onSubmit={handleSave}
                        isValid={validState.isValid}
                        errorMessage={validState.errorMessage}
                        isTextArea={isTextArea}
                        placeholder={placeholder}
                        textAreaRows={textAreaRows}
                    />
                ) : (
                    <CustomBLEditablePreview
                        CustomPreview={CustomPreview}
                        valueToPreview={valueToEdit}
                        isEditing={isEditing}
                        isLoading={isLoading}
                        placeholder={placeholder}
                        preserveWhitespace={preserveWhitespace}
                        onIsEditing={handleSetEditingToTrue}
                    />
                )}
            </Box>
            <BLEditableControls
                onSave={handleSave}
                onCancel={handleCancel}
                isEditing={isEditing}
                onIsEditing={handleSetEditingToTrue}
                isLoading={isLoading}
            />
        </Box>
    );
}

export default BLEditable;
