import { Autocomplete, Button, Chip, Stack, TextField, Typography } from '@mui/material';
import type { DashboardControls } from '../hooks/useDashboardControls';
import type { CardTags } from '../hooks/useCardTags';
import { nextTagFilter, tagStateOf } from './CardTagControl.helpers';

const MAX_TAG_CHIPS = 12;

export default function CardTagControl({
    tags: cardTags,
    controls,
}: {
    tags: CardTags;
    controls: Pick<
        DashboardControls,
        'canSaveTagFilter' | 'saveTagFilterAsDefault' | 'savingTagFilter' | 'saveTagFilterError'
    >;
}) {
    const { tags, filter, setFilter } = cardTags;
    // admins pick the project default; others see the chips only when a link changed the selection, to reset it
    if (tags.length === 0 || (!controls.canSaveTagFilter && !cardTags.changed)) return null;
    const many = tags.length > MAX_TAG_CHIPS;
    const shown = many ? tags.filter((t) => tagStateOf(filter, t.tag) !== 'off') : tags;

    return (
        <Stack spacing={0.5} sx={{ minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary">
                Tags: click to use only runs with a tag, again to leave them out
            </Typography>
            <Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
                {shown.map(({ tag, subjects }) => {
                    const state = tagStateOf(filter, tag);
                    return (
                        <Chip
                            key={tag}
                            size="small"
                            label={state === 'exclude' ? `not ${tag}` : `${tag} (${subjects})`}
                            color={state === 'require' ? 'primary' : state === 'exclude' ? 'error' : 'default'}
                            variant={state === 'off' ? 'outlined' : 'filled'}
                            onClick={() => setFilter(nextTagFilter(filter, tag))}
                            aria-label={`tag ${tag}: ${state === 'off' ? 'not used' : state === 'require' ? 'required' : 'excluded'}`}
                        />
                    );
                })}
                {many && (
                    <Autocomplete
                        size="small"
                        sx={{ minWidth: 160 }}
                        options={tags.filter((t) => tagStateOf(filter, t.tag) === 'off')}
                        value={null}
                        getOptionLabel={(t) => `${t.tag} (${t.subjects})`}
                        onChange={(_e, t) => t && setFilter(nextTagFilter(filter, t.tag))}
                        renderInput={(params) => <TextField {...params} label="Add a tag" />}
                    />
                )}
            </Stack>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                {cardTags.changed && (
                    <Button size="small" onClick={() => setFilter(cardTags.defaultFilter)}>
                        Reset tags
                    </Button>
                )}
                {cardTags.canSave && (
                    <Button
                        size="small"
                        disabled={controls.savingTagFilter}
                        onClick={() => controls.saveTagFilterAsDefault(filter)}
                        title="Everyone opens the dashboard on this tag selection"
                    >
                        Save as project default
                    </Button>
                )}
            </Stack>
            {controls.saveTagFilterError && (
                <Typography variant="caption" color="error">
                    Could not save the default
                </Typography>
            )}
        </Stack>
    );
}
