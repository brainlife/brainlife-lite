import { Autocomplete, Button, Chip, Stack, TextField, Typography } from '@mui/material';
import type { TagFilter } from '../ProjectDashboard.helpers';
import type { DashboardControls } from '../hooks/useDashboardControls';
import type { CardTags } from '../hooks/useCardTags';

/** Above this many user tags only the selected ones are chips; the rest are picked from a list. */
const MAX_TAG_CHIPS = 12;

type TagState = 'off' | 'require' | 'exclude';

function stateOf(filter: TagFilter, tag: string): TagState {
    if (filter.require.includes(tag)) return 'require';
    return filter.exclude.includes(tag) ? 'exclude' : 'off';
}

/** off -> require -> exclude -> off */
function cycle(filter: TagFilter, tag: string): TagFilter {
    const require = filter.require.filter((t) => t !== tag);
    const exclude = filter.exclude.filter((t) => t !== tag);
    const state = stateOf(filter, tag);
    if (state === 'off') return { require: [...require, tag], exclude };
    if (state === 'require') return { require, exclude: [...exclude, tag] };
    return { require, exclude };
}

/**
 * A card's user tags (the tags on its App's runs): click a tag to use only runs that carry it, again to leave those
 * runs out, again to clear it. Nothing is shown when the runs carry no tags.
 */
export default function CardTagControl({
    tags: cardTags,
    controls,
}: {
    tags: CardTags;
    controls: Pick<DashboardControls, 'saveTagFilterAsDefault' | 'savingTagFilter' | 'saveTagFilterError'>;
}) {
    const { tags, filter, setFilter } = cardTags;
    if (tags.length === 0) return null;
    const many = tags.length > MAX_TAG_CHIPS;
    const shown = many ? tags.filter((t) => stateOf(filter, t.tag) !== 'off') : tags;

    return (
        <Stack spacing={0.5} sx={{ minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary">
                Tags: click to use only runs with a tag, again to leave them out
            </Typography>
            <Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
                {shown.map(({ tag, subjects }) => {
                    const state = stateOf(filter, tag);
                    return (
                        <Chip
                            key={tag}
                            size="small"
                            label={state === 'exclude' ? `not ${tag}` : `${tag} (${subjects})`}
                            color={state === 'require' ? 'primary' : state === 'exclude' ? 'error' : 'default'}
                            variant={state === 'off' ? 'outlined' : 'filled'}
                            onClick={() => setFilter(cycle(filter, tag))}
                            aria-label={`tag ${tag}: ${state === 'off' ? 'not used' : state === 'require' ? 'required' : 'excluded'}`}
                        />
                    );
                })}
                {many && (
                    <Autocomplete
                        size="small"
                        sx={{ minWidth: 160 }}
                        options={tags.filter((t) => stateOf(filter, t.tag) === 'off')}
                        value={null}
                        getOptionLabel={(t) => `${t.tag} (${t.subjects})`}
                        onChange={(_e, t) => t && setFilter(cycle(filter, t.tag))}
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
