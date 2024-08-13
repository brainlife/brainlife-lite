export interface IAutocompleteBaseOption<T> {
    value: T;
    label: string;
    isFixed?: boolean;
    isDisabled?: boolean;
}
