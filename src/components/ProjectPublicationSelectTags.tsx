import { publicationQueries } from '@/hooks/publicationQueries';
import AutocompleteCreatable from '@/components/AutocompleteChakra/AutocompleteCreatableChakra';
import { IAutocompleteBaseOption } from '@components/AutocompleteChakra/AutocompleteChakra.types';
import { useQuery } from '@tanstack/react-query';
import { ActionMeta, MultiValue } from 'chakra-react-select';
import { useMemo } from 'react';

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
    const { data, isLoading: getAllPublicationIsLoading } = useQuery(publicationQueries.list());
    const allTags = useMemo(() => {
        const tagsSet = new Set<string>();
        (data?.pubs || []).forEach((pub) => {
            (pub.tags || []).forEach((tag) => {
                tagsSet.add(tag);
            });
        });

        return Array.from(tagsSet).map((tag) => ({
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
