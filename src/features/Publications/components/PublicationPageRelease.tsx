import { Avatar, Box, Chip, Paper, Stack, Typography, Link as MuiLink } from '@mui/material';
import { useMemo } from 'react';
import Citation from '@components/Citation';
import CopyButtonCitation from '@/domains/citation/CopyButtonCitation';
import { IApp } from '@/domains/app/App.model';
import { IPublicationDetailRelease } from '@/domains/publication/Publication.model';
import ExpandableText from '@/components/ExpandableText';
import DatatypeNext from '@/domains/datatype/DatatypeNext';
import prettyBytes from 'pretty-bytes';

function PublicationPageRelease({
    name,
    sets = [],
    apps = [],
    subjects,
    sessions,
    create_date,
}: IPublicationDetailRelease) {
    const formattedDate = useMemo(() => {
        return new Date(create_date || '').toLocaleDateString();
    }, [create_date]);

    return (
        <Paper elevation={0} sx={{ mb: 2, bgcolor: 'surfaceMuted' }}>
            <Box
                sx={{
                    p: 2,
                    pb: 0,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    flexWrap: 'wrap',
                }}
            >
                <Typography variant="body1" color="primary.main">
                    {name}
                </Typography>
                <Box sx={{ ml: 'auto', display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Chip size="small" label={`Released: ${formattedDate}`} color="primary" variant="outlined" />
                    <Chip size="small" label={`${subjects} subjects`} color="info" variant="outlined" />
                    <Chip size="small" label={`${sessions} sessions`} color="info" variant="outlined" />
                </Box>
            </Box>
            <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box>
                    <Typography variant="body2" color="primary.main">
                        Data
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        The following data objects are published as part of this release.
                    </Typography>
                    {sets.length === 0 && (
                        <Typography variant="body2" color="warning.main">
                            No data objects
                        </Typography>
                    )}
                    <Stack spacing={1}>
                        {sets.map(({ _id, datatype, datatype_tags, count, size }, setIdx) => (
                            <Paper key={_id || setIdx} elevation={0} sx={{ px: 2, py: 1, bgcolor: 'background.paper' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <DatatypeNext
                                        supportsGroupAnalysis={datatype?.groupAnalysis || false}
                                        datatypeTags={datatype_tags || []}
                                        name={datatype?.name || ''}
                                        size="sm"
                                        annotations={[]}
                                        fullWidth={false}
                                    />
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ ml: 'auto', flexShrink: 0 }}
                                    >
                                        {count ?? 0} objects · {prettyBytes(size || 0)}
                                    </Typography>
                                </Box>
                                {datatype?.desc && (
                                    <Box color="text.secondary">
                                        <ExpandableText variant="caption" noOfLines={1}>
                                            {datatype.desc}
                                        </ExpandableText>
                                    </Box>
                                )}
                            </Paper>
                        ))}
                    </Stack>
                </Box>

                <Box>
                    <Typography variant="body2" color="primary.main">
                        Preprocessing
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        The following Apps were used to generate the data in this release.
                    </Typography>
                    {apps.length === 0 && (
                        <Typography variant="body2" color="warning.main">
                            No apps
                        </Typography>
                    )}
                    <Stack spacing={1}>
                        {apps.map(({ _id, task, app }) => {
                            const releaseApp = app as IApp;
                            const doi = releaseApp?.doi || '';
                            return (
                                <Paper
                                    key={_id}
                                    elevation={0}
                                    sx={{
                                        px: 2,
                                        py: 1,
                                        bgcolor: 'background.paper',
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: 1,
                                    }}
                                >
                                    <Avatar src={releaseApp?.avatar} sx={{ width: 24, height: 24 }} />
                                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                        <MuiLink
                                            href={`https://github.com/${releaseApp?.github}/tree/${releaseApp?.github_branch}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            variant="body2"
                                            color="primary.main"
                                            underline="hover"
                                        >
                                            {releaseApp?.name || task?.name || 'App'}
                                        </MuiLink>
                                        <Typography component="div" variant="caption" color="text.secondary">
                                            <Citation doi={doi} />
                                        </Typography>
                                    </Box>
                                    <CopyButtonCitation doi={doi} />
                                </Paper>
                            );
                        })}
                    </Stack>
                </Box>

                <Box>
                    <Typography variant="body2" color="primary.main">
                        Analysis
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        The following jupyter notebook was used to perform an analysis of the data
                    </Typography>
                    <Typography variant="body2" color="warning.main">
                        No notebooks
                    </Typography>
                </Box>
            </Box>
        </Paper>
    );
}

export default PublicationPageRelease;
