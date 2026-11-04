import { publicationQueries } from '@/hooks/publicationQueries';
import { Autocomplete, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

function PublicationSelectTags({
    isLoading,
    onChange,
    selectedTags,
}: {
    selectedTags: string[];
    isLoading: boolean;
    onChange: (tags: string[]) => void;
}) {
    const { data, isLoading: publicationsAreLoading } = useQuery(publicationQueries.list());
    const allTags = useMemo(() => {
        const tags = new Set<string>();
        (data?.pubs || []).forEach((publication) => {
            (publication.tags || []).forEach((tag) => tags.add(tag));
        });
        return Array.from(tags);
    }, [data]);

    return (
        <Autocomplete
            multiple
            freeSolo
            options={allTags}
            value={selectedTags}
            loading={publicationsAreLoading || isLoading}
            onChange={(_, tags) => onChange(tags)}
            renderInput={(params) => <TextField {...params} size="small" placeholder="add tags..." />}
        />
    );
}

export default PublicationSelectTags;
