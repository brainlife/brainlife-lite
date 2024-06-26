import { ActionMeta, MultiValue } from 'chakra-react-select';
import { useMemo } from 'react';
import { IAutocompleteBaseOption } from '../../components/Autocomplete';
import AutocompleteCreatable from '../../components/AutocompleteCreatable';
import useGetPublications from '../../hooks/useGetPublications';

function ProjectPublicationSelectTags({
    isLoading,
    onChange,
    selectedTags,
}: {
    selectedTags: string[];
    isLoading: boolean;
    onChange: (
        newValue: MultiValue<IAutocompleteBaseOption<string>>,
        actionMeta: ActionMeta<IAutocompleteBaseOption<string>>
    ) => void;
}) {
    const { data, isLoading: getAllPublicationIsLoading } = useGetPublications();
    const allTags = useMemo(() => {
        return (data?.pubs || [])
            .reduce((acc, curr) => {
                return [...acc, ...(curr?.tags || [])];
            }, [] as string[])
            .map((tag) => ({
                label: tag,
                value: tag,
            }));
    }, [data]);

    const mappedTags = useMemo(() => {
        return (selectedTags || []).map((tag) => ({
            label: tag,
            value: tag,
        }));
    }, [selectedTags]);

    return (
        <AutocompleteCreatable
            noOptionsMessage="No tags found. Start typing to create a new one."
            isLoading={getAllPublicationIsLoading || isLoading}
            onChange={onChange}
            options={allTags}
            placeholder="add tags..."
            selectedOptions={mappedTags}
        />
    );
}

export default ProjectPublicationSelectTags;
