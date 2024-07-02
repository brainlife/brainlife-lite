import { Box, useToast } from '@chakra-ui/react';
import { useState } from 'react';
import { IBLEditableBase } from './BLEditable.models';
import BLEditableControls from './BLEditableControls';

function BLEditable<T>({
    valueToEdit,
    onChange,
    onSave,
    isLoading = false,
    previewProps,
    inputProps,
    CustomPreview,
    validationFunction,
    isTextArea = false,
    textAreaRows = 4,
    placeholder = '',
    CustomBLEditableInput,
    CustomBLEditablePreview,
}: IBLEditableBase<T>) {
    const toast = useToast();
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
            toast({
                title: validState.errorMessage,
                status: 'error',
                position: 'top-right',
                isClosable: true,
            });
            return;
        } else {
            onSave(valueToEdit);
            setOriginalVersion(valueToEdit);
        }
        handleSetEditingToFalse();
    };

    return (
        <Box width="100%" display="flex" justifyContent="space-between">
            <Box w="100%">
                {isEditing ? (
                    <CustomBLEditableInput
                        inputProps={inputProps}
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
                        previewProps={previewProps}
                        CustomPreview={CustomPreview}
                        valueToPreview={valueToEdit}
                        isEditing={isEditing}
                        isLoading={isLoading}
                        placeholder={placeholder}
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
