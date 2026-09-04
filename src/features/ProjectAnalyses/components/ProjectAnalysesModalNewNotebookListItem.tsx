import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import Datatype from '@/components/Datatype';
import { IGAArchive, IPublication, IPublicationRelease } from '@models/Publication.model';
import { Box, Radio, Stack, Typography } from '@mui/material';
import prettyBytes from 'pretty-bytes';
import { useMemo } from 'react';

function ProjectAnalysesModalNewNotebookListItem({
    publication,
    release,
    notebook,
    isSelected = false,
    onSelect,
}: {
    notebook: IGAArchive;
    release?: IPublicationRelease;
    publication?: IPublication;
    isSelected?: boolean;
    onSelect: (notebook: IGAArchive) => void;
}) {
    const formattedCreateDate = useMemo(() => {
        if (!release?.create_date) return undefined;
        const date = new Date(release.create_date || '');
        if (Number.isNaN(date.getTime())) return undefined;
        return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    }, [release?.create_date]);

    const authors = publication?.authors || [];
    const sets = (release?.sets || []).filter((set) => set.datatype?.groupAnalysis);
    const citationParts = [
        publication?.name ? `Published in ${publication.name}` : undefined,
        formattedCreateDate,
    ].filter(Boolean);

    return (
        <Box
            onClick={() => onSelect(notebook)}
            sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1.25,
                px: 1.5,
                py: 1.25,
                height: '100%',
                border: '1px solid',
                borderColor: isSelected ? 'primary.main' : 'divider',
                bgcolor: isSelected ? 'grey.50' : 'background.paper',
                borderRadius: 0.5,
                cursor: 'pointer',
                transition: 'border-color 0.15s ease, background-color 0.15s ease',
                '&:hover': {
                    borderColor: 'primary.main',
                },
            }}
        >
            <Radio checked={isSelected} size="small" disableRipple tabIndex={-1} sx={{ p: 0.25, mt: 0.15 }} />
            <Stack spacing={0.75} sx={{ minWidth: 0, flex: 1 }}>
                <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.35, wordBreak: 'break-word' }}>
                        {notebook.notebook}
                    </Typography>
                    {notebook.name && notebook.name !== notebook.notebook && (
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: 'block', mt: 0.15, lineHeight: 1.45 }}
                        >
                            {notebook.name}
                        </Typography>
                    )}
                    {citationParts.length > 0 && (
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: 'block', mt: 0.25, lineHeight: 1.45 }}
                        >
                            {citationParts.join(' · ')}
                        </Typography>
                    )}
                </Box>

                {notebook.container && (
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                            fontFamily: 'monospace',
                            fontSize: '0.6875rem',
                            lineHeight: 1.4,
                            wordBreak: 'break-all',
                        }}
                    >
                        {notebook.container}
                    </Typography>
                )}

                {sets.length > 0 && (
                    <Stack spacing={0.25}>
                        {sets.map(({ _id, datatype, datatype_tags, size }) => (
                            <Stack key={_id} direction="row" spacing={1} alignItems="center">
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ width: 64, flexShrink: 0, fontFamily: 'monospace', fontSize: '0.6875rem' }}
                                >
                                    {prettyBytes(size || 0)}
                                </Typography>
                                <Datatype
                                    name={datatype?.name || ''}
                                    datatypeTags={datatype_tags || []}
                                    annotations={[]}
                                    displayMode="single-line-all"
                                    supportsGroupAnalysis={datatype?.groupAnalysis || false}
                                />
                            </Stack>
                        ))}
                    </Stack>
                )}

                {authors.length > 0 && (
                    <Stack
                        direction="row"
                        spacing={0.75}
                        flexWrap="wrap"
                        useFlexGap
                        onClick={(event) => event.stopPropagation()}
                    >
                        {authors.map((authorId) => (
                            <AvatarProfileProjectUser
                                key={authorId}
                                userId={authorId}
                                variant="dense"
                                displayName="fullname"
                            />
                        ))}
                    </Stack>
                )}
            </Stack>
        </Box>
    );
}

export default ProjectAnalysesModalNewNotebookListItem;
