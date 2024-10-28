import {
    ActionMeta,
    CreatableSelect,
    FormatOptionLabelMeta,
    GroupBase,
    MultiValue,
    SelectComponentsConfig,
} from 'chakra-react-select';
import { IAutocompleteBaseOption } from './Autocomplete.types';

function AutocompleteCreatable<T>({
    options,
    selectedOptions,
    onChange,
    placeholder = '',
    isLoading = false,
    isDisabled = false,
    components,
    formatLabel,
    noOptionsMessage = '',
    size = 'md',
}: {
    options: IAutocompleteBaseOption<T>[];
    selectedOptions: IAutocompleteBaseOption<T>[];
    onChange: (
        newValue: MultiValue<IAutocompleteBaseOption<T>>,
        actionMeta: ActionMeta<IAutocompleteBaseOption<T>>
    ) => void;
    placeholder?: string;
    isLoading?: boolean;
    isDisabled?: boolean;
    components?: Partial<
        SelectComponentsConfig<IAutocompleteBaseOption<T>, true, GroupBase<IAutocompleteBaseOption<T>>>
    >;
    formatLabel?:
        | ((
              data: IAutocompleteBaseOption<T>,
              formatOptionLabelMeta: FormatOptionLabelMeta<IAutocompleteBaseOption<T>>
          ) => React.ReactNode)
        | undefined;
    noOptionsMessage?: string;
    size?: 'sm' | 'md' | 'lg';
}) {
    console.log({ options });
    return (
        <CreatableSelect
            isMulti
            styles={{
                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
            }}
            noOptionsMessage={() => <>{noOptionsMessage}</>}
            menuPortalTarget={document.body}
            placeholder={placeholder}
            size={size}
            value={selectedOptions}
            chakraStyles={{
                container: (provided) => ({
                    ...provided,
                    bgColor: 'currBgColor',
                }),
            }}
            isClearable={false}
            onChange={onChange}
            options={options}
            closeMenuOnSelect
            isLoading={isLoading}
            isDisabled={isDisabled}
            formatOptionLabel={formatLabel}
            components={components}
        />
    );
}

export default AutocompleteCreatable;
