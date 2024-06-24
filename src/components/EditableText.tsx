import {
    Box,
    Editable,
    EditableInput,
    EditableProps,
    EditableTextarea,
    Input,
    InputProps,
    useToast,
} from '@chakra-ui/react';
import { useState } from 'react';
import EditableControls from './EditableControls';
import EditablePreview from './EditablePreview';

function EditableText({
    textToEdit,
    editableProps = {},
    editableInputProps = {},
    onChange,
    required = false,
    isLoading = false,
    onSave,
    CustomPreview = undefined,
    isTextArea = false,
    placeholder = '',
}: {
    textToEdit: string;
    isLoading: boolean;
    onChange: (text: string) => void;
    onSave: () => void;
    placeholder?: string;
    CustomPreview?: JSX.Element;
    required?: boolean;
    editableProps?: EditableProps;
    editableInputProps?: InputProps;
    isTextArea?: boolean;
}) {
    const [originalText, setOriginalText] = useState('');
    const toast = useToast();

    const handleOnCancel = () => {
        onChange(originalText);
    };

    const handleOnEdit = () => {
        setOriginalText(textToEdit);
    };

    const handleOnSave = () => {
        if (required && !textToEdit.trim()) {
            toast({
                status: 'error',
                title: 'Value cannot be empty',
                position: 'top-right',
            });
            handleOnCancel();
            return;
        } else {
            onSave();
        }
    };

    const handleChange = (newVal: string) => {
        onChange(newVal);
    };

    return (
        <Editable
            placeholder={placeholder}
            onChange={handleChange}
            onCancel={handleOnCancel}
            onEdit={handleOnEdit}
            value={textToEdit}
            onSubmit={handleOnSave}
            onBlur={handleOnCancel}
            submitOnBlur={false}
            color={!textToEdit ? 'warning' : 'inherit'}
            {...editableProps}
        >
            <Box display="flex" w="100%" alignItems="center">
                <Box mr="4" w="100%">
                    <EditablePreview isLoading={isLoading} CustomPreview={CustomPreview} />
                    {isTextArea ? (
                        <EditableTextarea padding={4} rows={8} w="100%" />
                    ) : (
                        <Input w="100%" as={EditableInput} {...editableInputProps} />
                    )}
                </Box>
                <Box>{!isLoading && <EditableControls />}</Box>
            </Box>
        </Editable>
    );
}

export default EditableText;
