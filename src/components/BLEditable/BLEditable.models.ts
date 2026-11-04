import { ReactNode } from 'react';

export interface IBLEditableInput<T> {
    onChange: (newVal: T) => void;
    onSubmit: () => void;
    value: T;
    isTextArea?: boolean;
    isValid?: boolean;
    errorMessage?: string;
    placeholder?: string;
    textAreaRows?: number;
}

export interface IBLEditablePreview<T> {
    isLoading: boolean;
    isEditing: boolean;
    CustomPreview: ReactNode;
    valueToPreview: T;
    onIsEditing?: () => void;
    placeholder?: string;
    preserveWhitespace?: boolean;
}

export type IBLEditable<T> = Omit<IBLEditableBase<T>, 'CustomBLEditableInput' | 'CustomBLEditablePreview'>;

export interface IBLEditableBase<T> {
    valueToEdit: T;
    onChange: (newVal: T) => void;
    onSave: (valToSave: T) => void;
    CustomBLEditableInput: (props: IBLEditableInput<T>) => ReactNode;
    CustomBLEditablePreview: (props: IBLEditablePreview<T>) => ReactNode;
    isLoading?: boolean;
    CustomPreview?: ReactNode;
    validationFunction?: (text: T) => { isValid: boolean; errorMessage: string };
    isTextArea?: boolean;
    textAreaRows?: number;
    placeholder?: string;
    preserveWhitespace?: boolean;
}
