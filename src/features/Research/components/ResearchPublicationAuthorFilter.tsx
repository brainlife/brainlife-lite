import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import { Autocomplete, Box, Chip, Stack, TextField, Typography } from '@mui/material';
import { getResearchAuthorLabel } from '../hooks/useSearchPublications.helpers';

function ResearchPublicationAuthorFilter({
    options,
    value,
    isLoading = false,
    onChange,
}: {
    options: IBrainlifeLiteProfile[];
    value: IBrainlifeLiteProfile[];
    isLoading?: boolean;
    onChange: (authors: IBrainlifeLiteProfile[]) => void;
}) {
    return (
        <Autocomplete
            multiple
            size="medium"
            loading={isLoading}
            options={options}
            value={value}
            onChange={(_, authors) => onChange(authors)}
            getOptionLabel={getResearchAuthorLabel}
            isOptionEqualToValue={(option, selected) =>
                (option.sub?.toString() ?? '') === (selected.sub?.toString() ?? '')
            }
            filterOptions={(filterableOptions, { inputValue }) => {
                const query = inputValue.trim().toLowerCase();
                if (!query) return filterableOptions;

                return filterableOptions.filter((author) => {
                    const searchableText = `${author.fullname?.toLowerCase() ?? ''}${author.email?.toLowerCase() ?? ''}${author.username?.toLowerCase() ?? ''}`;
                    return searchableText.includes(query);
                });
            }}
            renderValue={(selectedAuthors, getItemProps) =>
                selectedAuthors.map((author, index) => (
                    <Chip
                        {...getItemProps({ index })}
                        key={author.sub?.toString() ?? ''}
                        size="small"
                        label={getResearchAuthorLabel(author)}
                    />
                ))
            }
            renderOption={(props, author) => {
                const { key, ...optionProps } = props;
                return (
                    <Box key={key} component="li" {...optionProps} width="100%" minWidth={0}>
                        <Stack width="100%">
                            <Typography variant="body2" noWrap>
                                {author.fullname}
                            </Typography>
                            {author.email && (
                                <Typography variant="body2" color="text.secondary" noWrap>
                                    {author.email}
                                </Typography>
                            )}
                        </Stack>
                    </Box>
                );
            }}
            renderInput={(params) => <TextField {...params} label="Authors" placeholder="Filter..." />}
        />
    );
}

export default ResearchPublicationAuthorFilter;
