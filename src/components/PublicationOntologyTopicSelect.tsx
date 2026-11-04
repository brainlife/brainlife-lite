import { mergeOntologyTopics, ontologyTopicMatches } from '@/features/Publications/ontologyTopics';
import { IPublicationOntologyTopic } from '@/models/Publication.model';
import { Autocomplete, Chip, Stack, TextField, Typography } from '@mui/material';
import { useMemo } from 'react';

type TopicOption = {
    label: string;
    value: string;
    topic: IPublicationOntologyTopic;
};

function toOption(topic: IPublicationOntologyTopic): TopicOption {
    return { label: topic.label, value: topic.id, topic };
}

function PublicationOntologyTopicSelect({
    value,
    onChange,
    isLoading = false,
}: {
    value: IPublicationOntologyTopic[];
    onChange: (topics: IPublicationOntologyTopic[]) => void;
    isLoading?: boolean;
}) {
    const options = useMemo(() => mergeOntologyTopics(value).map(toOption), [value]);

    return (
        <Autocomplete
            multiple
            loading={isLoading}
            options={options}
            value={value.map(toOption)}
            getOptionLabel={(option) => option.label}
            isOptionEqualToValue={(option, selected) => option.value === selected.value}
            filterOptions={(topicOptions, state) =>
                topicOptions.filter((option) => ontologyTopicMatches(option.topic, state.inputValue))
            }
            onChange={(_, topics) => onChange(topics.map((option) => option.topic))}
            renderTags={(topics, getTagProps) =>
                topics.map((option, index) => {
                    const { key, ...tagProps } = getTagProps({ index });
                    return <Chip key={key} {...tagProps} size="small" label={option.label} />;
                })
            }
            renderOption={(props, option) => (
                <li {...props} key={option.value}>
                    <Stack spacing={0.25}>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="body2" fontWeight={600}>
                                {option.topic.label}
                            </Typography>
                            {option.topic.ontology && (
                                <Chip size="small" color="success" variant="outlined" label={option.topic.ontology} />
                            )}
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                            {[option.topic.category, option.topic.description].filter(Boolean).join(' · ')}
                        </Typography>
                    </Stack>
                </li>
            )}
            renderInput={(params) => (
                <TextField {...params} size="small" placeholder="Search topics, ontologies, methods, or software..." />
            )}
        />
    );
}

export default PublicationOntologyTopicSelect;
