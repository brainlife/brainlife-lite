export interface IAutocompleteBaseOption<T> {
    value: T;
    label: string;
    data?: any;
    isFixed?: boolean;
    isDisabled?: boolean;
}
