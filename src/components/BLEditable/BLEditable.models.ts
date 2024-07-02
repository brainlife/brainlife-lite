import { InputProps, TextProps, TextareaProps } from '@chakra-ui/react';

export interface IBLEditableInput<T> {
    onChange: (newVal: T) => void;
    onSubmit: () => void;
    value: T;
    inputProps?: InputProps | TextareaProps;
    isTextArea?: boolean;
    isValid?: boolean;
    errorMessage?: string;
    placeholder?: string;
    textAreaRows?: number;
}

export interface IBLEditableTextControls {
    isEditing: boolean;
    onIsEditing: (value: boolean) => void;
    onSave: () => void;
    onCancel: () => void;
}

export interface IBLEditablePreview<T> {
    isLoading: boolean;
    isEditing: boolean;
    CustomPreview: JSX.Element | undefined;
    valueToPreview: T;
    previewProps?: TextProps;
    onIsEditing?: () => void;
    placeholder?: string;
}

export type IBLEditable<T> = Omit<IBLEditableBase<T>, 'CustomBLEditableInput' | 'CustomBLEditablePreview'>;

export interface IBLEditableBase<T> {
    valueToEdit: T;
    onChange: (newVal: T) => void;
    onSave: (valToSave: T) => void;
    CustomBLEditableInput: (props: IBLEditableInput<T>) => JSX.Element;
    CustomBLEditablePreview: (props: IBLEditablePreview<T>) => JSX.Element;
    isLoading?: boolean;
    previewProps?: TextProps;
    inputProps?: InputProps | TextareaProps;
    CustomPreview?: JSX.Element;
    validationFunction?: (text: T) => { isValid: boolean; errorMessage: string };
    isTextArea?: boolean;
    textAreaRows?: number;
    placeholder?: string;
}
