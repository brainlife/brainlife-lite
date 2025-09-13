import { IAutocompleteBaseOption } from '@/components/AutocompleteChakra/AutocompleteChakra.types';
import useGetDatasetTagsInProjectByProjectId from '@/hooks/useGetAllDatasetTagsInProjectByProjectId';
import AutocompleteCreatable from '@/components/AutocompleteChakra/AutocompleteCreatableChakra';
import { ActionMeta, MultiValue } from 'chakra-react-select';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

function AddAppModalConfigureAppFormComponentsOutputs({
    selectedTags,
    onChange,
}: {
    selectedTags: string[];
    onChange: (
        newValue: MultiValue<IAutocompleteBaseOption<string>>,
        actionMeta: ActionMeta<IAutocompleteBaseOption<string>>
    ) => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: tags, isLoading } = useGetDatasetTagsInProjectByProjectId(projectId);

    const allTags = useMemo(() => {
        if (!tags) return [];
        return tags.map((tag) => ({
            label: tag,
            value: tag,
        }));
    }, [tags]);

    const mappedTags = useMemo(() => {
        return (selectedTags || []).map((tag) => ({
            label: tag,
            value: tag,
        }));
    }, [selectedTags]);

    return (
        <AutocompleteCreatable
            noOptionsMessage="No tags found. Start typing to create a new one."
            isLoading={isLoading}
            onChange={onChange}
            options={allTags}
            placeholder="add tags..."
            size="sm"
            selectedOptions={mappedTags}
        />
    );
}

export default AddAppModalConfigureAppFormComponentsOutputs;
