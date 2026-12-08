export interface IAutocompleteBaseOption<T> {
    value: T;
    label: string;
    data?: unknown;
    isFixed?: boolean;
    isDisabled?: boolean;
}
