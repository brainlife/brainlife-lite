import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import {
    Box,
    Button,
    FormHelperText,
    FormLabel,
    Grid,
    IconButton,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import {
    IPublicationGroup,
    IPublicationGroupResource,
    IPublicationGroupVideo,
    IPublicationGroupViewerLink,
    IPublicationGroupVisualization,
} from '@/domains/publication/Publication.model';
import { Plus, Trash2 } from 'lucide-react';
import { memo } from 'react';
import usePublicationSettingsGroupForm from '@/features/PublicationSettings/hooks/usePublicationSettingsGroupForm';
import PublicationSettingsGroupMediaInteractive from './PublicationSettingsGroupMediaInteractive';
import {
    publicationGroupSectionPropsAreEqual,
    updateAt,
    type MediaDraftType,
} from './PublicationSettingsGroups.helpers';
import * as groupStyles from './PublicationSettingsGroups.consts';

const MEDIA_TYPE_OPTIONS: Array<{ value: MediaDraftType; label: string; help: string; example: string }> = [
    {
        value: 'interactive',
        label: 'Interactive Viewer',
        help: 'Choose a project dataset, then select one of the web viewers supported by its datatype.',
        example: 'Examples: NiiVue for volumes or tracts, Neuroglancer for Zarr data.',
    },
    {
        value: 'viewer-link',
        label: 'External Link Viewer (iframe)',
        help: 'Embed an external hosted app URL (for example web Neuroglancer or NiiVue).',
        example: 'Example URL: https://my-viewer.org/session/abc123',
    },
    {
        value: 'image',
        label: 'Image (JPEG, PNG, etc)',
        help: 'Add a static image and optional caption to the image gallery.',
        example: 'Example URL: https://example.org/figures/figure-1.png',
    },
    {
        value: 'video',
        label: 'Video (MP4)',
        help: 'Add a movie to the built-in player.',
        example: 'Example URL: https://cdn.example.org/videos/demo.mp4',
    },
    {
        value: 'asset',
        label: 'Link / Asset (Preprint, GitHub, etc)',
        help: 'Add an external link shown in the assets/resources section.',
        example: 'Example URL: https://example.org/files/supplementary.pdf',
    },
];

type GroupFormState = ReturnType<typeof usePublicationSettingsGroupForm>;

interface PublicationSettingsGroupMediaProps
    extends Pick<
        GroupFormState,
        | 'group'
        | 'mediaDraftTypeByGroup'
        | 'setMediaDraftTypeByGroup'
        | 'addMediaItem'
        | 'interactiveAddOpenByGroup'
        | 'setInteractiveAddOpenByGroup'
        | 'interactiveAddDatasetIdByGroup'
        | 'setInteractiveAddDatasetIdByGroup'
        | 'interactiveDatasetsQuery'
        | 'interactiveDatasetsByDatatype'
        | 'availableInteractiveDatasets'
        | 'onInteractiveDatasetChosen'
        | 'interactiveDatatypeLoadingById'
        | 'interactiveDatatypeErrorById'
        | 'interactiveDatasetById'
        | 'interactiveViewerOptionsForGroup'
        | 'addInteractiveViewerFromDataset'
        | 'savedInteractiveDatasetsQuery'
    > {
    groupIndex: number;
    updateGroup: (index: number, patch: Partial<IPublicationGroup>) => void;
}

function PublicationSettingsGroupMedia({
    groupIndex,
    updateGroup,
    group,
    mediaDraftTypeByGroup,
    setMediaDraftTypeByGroup,
    addMediaItem,
    interactiveAddOpenByGroup,
    setInteractiveAddOpenByGroup,
    interactiveAddDatasetIdByGroup,
    setInteractiveAddDatasetIdByGroup,
    interactiveDatasetsQuery,
    interactiveDatasetsByDatatype,
    availableInteractiveDatasets,
    onInteractiveDatasetChosen,
    interactiveDatatypeLoadingById,
    interactiveDatatypeErrorById,
    interactiveDatasetById,
    interactiveViewerOptionsForGroup,
    addInteractiveViewerFromDataset,
    savedInteractiveDatasetsQuery,
}: PublicationSettingsGroupMediaProps) {
    return (
        <EditFormSection
            title="Media"
            description="Images, viewers, video, and links for this group."
            showDivider={false}
        >
            <PageSection layout="dualColumn">
                <Box>
                    <FormLabel>Media</FormLabel>
                    <FormHelperText sx={{ mx: 0 }}>Choose a media type to add.</FormHelperText>
                </Box>
                <Stack spacing={4}>
                    <Grid container spacing={3} sx={{ alignItems: 'center' }}>
                        <Grid size={{ xs: 12, md: 6 }} sx={{ mt: 1 }}>
                            <TextField
                                select
                                fullWidth
                                sx={{ mt: 0 }}
                                size="small"
                                label="Media type"
                                value={mediaDraftTypeByGroup[groupIndex] || 'interactive'}
                                onChange={(e) =>
                                    setMediaDraftTypeByGroup((prev) => ({
                                        ...prev,
                                        [groupIndex]: e.target.value as MediaDraftType,
                                    }))
                                }
                                slotProps={{ select: { native: true } }}
                            >
                                {MEDIA_TYPE_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }} sx={{ mt: 1 }}>
                            <Button
                                variant="contained"
                                startIcon={<Plus size={16} />}
                                onClick={() =>
                                    addMediaItem(groupIndex, mediaDraftTypeByGroup[groupIndex] || 'interactive')
                                }
                            >
                                Media item
                            </Button>
                        </Grid>
                        <Grid size={12}>
                            <Box sx={groupStyles.mediaHelpCardSx}>
                                <Box sx={groupStyles.mediaHelpTitleSx}>
                                    {
                                        MEDIA_TYPE_OPTIONS.find(
                                            (option) =>
                                                option.value === (mediaDraftTypeByGroup[groupIndex] || 'interactive')
                                        )?.label
                                    }
                                </Box>
                                <div>
                                    {
                                        MEDIA_TYPE_OPTIONS.find(
                                            (option) =>
                                                option.value === (mediaDraftTypeByGroup[groupIndex] || 'interactive')
                                        )?.help
                                    }
                                </div>
                                <Box sx={groupStyles.mediaHelpExampleSx}>
                                    {
                                        MEDIA_TYPE_OPTIONS.find(
                                            (option) =>
                                                option.value === (mediaDraftTypeByGroup[groupIndex] || 'interactive')
                                        )?.example
                                    }
                                </Box>
                            </Box>
                        </Grid>
                    </Grid>

                    {(group.visualizations || []).length > 0 && (
                        <Paper elevation={0} sx={{ mt: 4, backgroundColor: 'surfaceMuted', padding: 2 }}>
                            <Typography fontWeight={600} sx={{ mb: 2 }}>
                                Image (JPEG, PNG, etc)
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                                Upload or reference static image URLs with optional captions.
                            </Typography>
                            {(group.visualizations || []).map((visualization, visualizationIndex) => (
                                <Paper
                                    key={visualizationIndex}
                                    elevation={0}
                                    sx={{ backgroundColor: 'background.paper', padding: 2, mb: 2 }}
                                >
                                    <IconButton
                                        aria-label="Remove visualization"
                                        size="small"
                                        color="error"
                                        onClick={() => {
                                            const visualizations = [...(group.visualizations || [])];
                                            visualizations.splice(visualizationIndex, 1);
                                            updateGroup(groupIndex, {
                                                visualizations,
                                            });
                                        }}
                                        sx={{ display: 'flex', width: 'fit-content', ml: 'auto', mt: -1, mr: -1 }}
                                    >
                                        <Trash2 size={16} />
                                    </IconButton>
                                    <Stack direction="row" spacing={2} alignItems="stretch">
                                        <TextField
                                            size="small"
                                            value={visualization.url || ''}
                                            placeholder="Image URL"
                                            onChange={(e) => {
                                                const visualizations = updateAt(
                                                    group.visualizations || [],
                                                    visualizationIndex,
                                                    {
                                                        ...visualization,
                                                        url: e.target.value,
                                                    } as IPublicationGroupVisualization
                                                );
                                                updateGroup(groupIndex, {
                                                    visualizations,
                                                });
                                            }}
                                            sx={{ flex: 1, minWidth: 0 }}
                                        />
                                        <TextField
                                            size="small"
                                            value={visualization.caption || ''}
                                            placeholder="Caption"
                                            onChange={(e) => {
                                                const visualizations = updateAt(
                                                    group.visualizations || [],
                                                    visualizationIndex,
                                                    {
                                                        ...visualization,
                                                        caption: e.target.value,
                                                    } as IPublicationGroupVisualization
                                                );
                                                updateGroup(groupIndex, {
                                                    visualizations,
                                                });
                                            }}
                                            sx={{ flex: 1, minWidth: 0 }}
                                        />
                                    </Stack>
                                </Paper>
                            ))}
                            <Button
                                size="small"
                                variant="outlined"
                                startIcon={<Plus size={16} />}
                                onClick={() =>
                                    updateGroup(groupIndex, {
                                        visualizations: [
                                            ...(group.visualizations || []),
                                            {
                                                url: '',
                                                caption: '',
                                            } as IPublicationGroupVisualization,
                                        ],
                                    })
                                }
                            >
                                Add Image
                            </Button>
                        </Paper>
                    )}
                    <PublicationSettingsGroupMediaInteractive
                        groupIndex={groupIndex}
                        updateGroup={updateGroup}
                        group={group}
                        interactiveAddOpenByGroup={interactiveAddOpenByGroup}
                        setInteractiveAddOpenByGroup={setInteractiveAddOpenByGroup}
                        interactiveAddDatasetIdByGroup={interactiveAddDatasetIdByGroup}
                        setInteractiveAddDatasetIdByGroup={setInteractiveAddDatasetIdByGroup}
                        interactiveDatasetsQuery={interactiveDatasetsQuery}
                        interactiveDatasetsByDatatype={interactiveDatasetsByDatatype}
                        availableInteractiveDatasets={availableInteractiveDatasets}
                        onInteractiveDatasetChosen={onInteractiveDatasetChosen}
                        interactiveDatatypeLoadingById={interactiveDatatypeLoadingById}
                        interactiveDatatypeErrorById={interactiveDatatypeErrorById}
                        interactiveDatasetById={interactiveDatasetById}
                        interactiveViewerOptionsForGroup={interactiveViewerOptionsForGroup}
                        addInteractiveViewerFromDataset={addInteractiveViewerFromDataset}
                        addMediaItem={addMediaItem}
                        savedInteractiveDatasetsQuery={savedInteractiveDatasetsQuery}
                    />

                    {(group.viewerLinks || []).length > 0 && (
                        <Paper elevation={0} sx={{ mt: 4, backgroundColor: 'surfaceMuted', padding: 2 }}>
                            <Typography fontWeight={600} sx={{ mb: 2 }}>
                                External Link Viewer (iframe)
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                                Use this when you already host a viewer URL (for example web Neuroglancer or web NiiVue)
                                and want it embedded as a tab.
                            </Typography>
                            {(group.viewerLinks || []).map((viewerLink, viewerIndex) => (
                                <Paper
                                    key={viewerIndex}
                                    elevation={0}
                                    sx={{ backgroundColor: 'background.paper', padding: 2, mb: 2 }}
                                >
                                    <IconButton
                                        aria-label="Remove viewer link"
                                        size="small"
                                        color="error"
                                        onClick={() => {
                                            const viewerLinks = [...(group.viewerLinks || [])];
                                            viewerLinks.splice(viewerIndex, 1);
                                            updateGroup(groupIndex, {
                                                viewerLinks,
                                            });
                                        }}
                                        sx={{ display: 'flex', width: 'fit-content', ml: 'auto', mt: -1, mr: -1 }}
                                    >
                                        <Trash2 size={16} />
                                    </IconButton>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <TextField
                                            size="small"
                                            value={viewerLink.title || ''}
                                            placeholder="Tab label (e.g. Neuroglancer)"
                                            onChange={(e) => {
                                                const viewerLinks = updateAt(group.viewerLinks || [], viewerIndex, {
                                                    ...viewerLink,
                                                    title: e.target.value,
                                                });
                                                updateGroup(groupIndex, {
                                                    viewerLinks,
                                                });
                                            }}
                                            sx={{ flex: 1, minWidth: 0 }}
                                        />
                                        <TextField
                                            size="small"
                                            value={viewerLink.url || ''}
                                            placeholder="https://my-viewer.org/session/abc123"
                                            onChange={(e) => {
                                                const viewerLinks = updateAt(group.viewerLinks || [], viewerIndex, {
                                                    ...viewerLink,
                                                    url: e.target.value,
                                                });
                                                updateGroup(groupIndex, {
                                                    viewerLinks,
                                                });
                                            }}
                                            sx={{ flex: 1, minWidth: 0 }}
                                        />
                                    </Stack>
                                </Paper>
                            ))}
                            <Button
                                size="small"
                                variant="outlined"
                                startIcon={<Plus size={16} />}
                                onClick={() =>
                                    updateGroup(groupIndex, {
                                        viewerLinks: [
                                            ...(group.viewerLinks || []),
                                            {
                                                title: '',
                                                url: '',
                                            } as IPublicationGroupViewerLink,
                                        ],
                                    })
                                }
                            >
                                Add External Link
                            </Button>
                        </Paper>
                    )}

                    {(group.videoPlaylist || []).length > 0 && (
                        <Paper elevation={0} sx={{ mt: 4, backgroundColor: 'surfaceMuted', padding: 2 }}>
                            <Typography fontWeight={600} sx={{ mb: 2 }}>
                                Video (MP4)
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                                Recommended format: MP4 (H.264) for best browser compatibility.
                            </Typography>
                            {(group.videoPlaylist || []).map((movie, movieIndex) => (
                                <Paper
                                    key={movieIndex}
                                    elevation={0}
                                    sx={{ backgroundColor: 'background.paper', padding: 2, mb: 2 }}
                                >
                                    <IconButton
                                        aria-label="Remove movie"
                                        size="small"
                                        color="error"
                                        onClick={() => {
                                            const videoPlaylist = [...(group.videoPlaylist || [])];
                                            videoPlaylist.splice(movieIndex, 1);
                                            updateGroup(groupIndex, {
                                                videoPlaylist,
                                            });
                                        }}
                                        sx={{ display: 'flex', width: 'fit-content', ml: 'auto', mt: -1, mr: -1 }}
                                    >
                                        <Trash2 size={16} />
                                    </IconButton>
                                    <Stack direction="row" spacing={2} alignItems="flex-start">
                                        <TextField
                                            size="small"
                                            value={movie.title || ''}
                                            placeholder="Title"
                                            onChange={(e) => {
                                                const videoPlaylist = updateAt(group.videoPlaylist || [], movieIndex, {
                                                    ...movie,
                                                    title: e.target.value,
                                                });
                                                updateGroup(groupIndex, {
                                                    videoPlaylist,
                                                });
                                            }}
                                            sx={{ flex: 1, minWidth: 0 }}
                                        />
                                        <TextField
                                            size="small"
                                            value={movie.url || ''}
                                            placeholder="https://example.com/movie.mp4"
                                            onChange={(e) => {
                                                const videoPlaylist = updateAt(group.videoPlaylist || [], movieIndex, {
                                                    ...movie,
                                                    url: e.target.value,
                                                });
                                                updateGroup(groupIndex, {
                                                    videoPlaylist,
                                                });
                                            }}
                                            sx={{ flex: 1, minWidth: 0 }}
                                        />
                                    </Stack>
                                </Paper>
                            ))}
                            <Button
                                size="small"
                                variant="outlined"
                                startIcon={<Plus size={16} />}
                                onClick={() =>
                                    updateGroup(groupIndex, {
                                        videoPlaylist: [
                                            ...(group.videoPlaylist || []),
                                            {
                                                title: '',
                                                url: '',
                                            } as IPublicationGroupVideo,
                                        ],
                                    })
                                }
                            >
                                Add Video
                            </Button>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                                Movies play in order and loop. MP4 with H.264 has the broadest browser support.
                            </Typography>
                        </Paper>
                    )}

                    {(group.resources || []).length > 0 && (
                        <Paper elevation={0} sx={{ mt: 4, backgroundColor: 'surfaceMuted', padding: 2 }}>
                            <Typography fontWeight={600} sx={{ mb: 2 }}>
                                Link / Asset (Preprint, GitHub, etc)
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                                Examples: preprint DOI link, GitHub repository, methods notebook, or supplementary
                                files.
                            </Typography>
                            {(group.resources || []).map((resource, resourceIndex) => (
                                <Paper
                                    elevation={0}
                                    key={resourceIndex}
                                    sx={{ backgroundColor: 'background.paper', padding: 2, mb: 2 }}
                                >
                                    <IconButton
                                        aria-label="Remove resource"
                                        size="small"
                                        color="error"
                                        onClick={() => {
                                            const resources = [...(group.resources || [])];
                                            resources.splice(resourceIndex, 1);
                                            updateGroup(groupIndex, {
                                                resources,
                                            });
                                        }}
                                        sx={{ display: 'flex', width: 'fit-content', ml: 'auto', mt: -1, mr: -1 }}
                                    >
                                        <Trash2 size={16} />
                                    </IconButton>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <TextField
                                            size="small"
                                            value={resource.label || ''}
                                            placeholder="Label"
                                            onChange={(e) => {
                                                const resources = updateAt(group.resources || [], resourceIndex, {
                                                    ...resource,
                                                    label: e.target.value,
                                                } as IPublicationGroupResource);
                                                updateGroup(groupIndex, {
                                                    resources,
                                                });
                                            }}
                                            sx={{ flex: 1, minWidth: 0 }}
                                        />
                                        <TextField
                                            size="small"
                                            value={resource.url || ''}
                                            placeholder="https://"
                                            onChange={(e) => {
                                                const resources = updateAt(group.resources || [], resourceIndex, {
                                                    ...resource,
                                                    url: e.target.value,
                                                } as IPublicationGroupResource);
                                                updateGroup(groupIndex, {
                                                    resources,
                                                });
                                            }}
                                            sx={{ flex: 1, minWidth: 0 }}
                                        />
                                    </Stack>
                                </Paper>
                            ))}
                            <Button
                                size="small"
                                variant="outlined"
                                startIcon={<Plus size={16} />}
                                onClick={() =>
                                    updateGroup(groupIndex, {
                                        resources: [
                                            ...(group.resources || []),
                                            {
                                                label: '',
                                                url: '',
                                            } as IPublicationGroupResource,
                                        ],
                                    })
                                }
                            >
                                Add Link / Asset
                            </Button>
                        </Paper>
                    )}
                </Stack>
            </PageSection>
        </EditFormSection>
    );
}

const MEDIA_GROUP_FIELDS = [
    'visualizations',
    'viewerLinks',
    'videoPlaylist',
    'resources',
    'interactiveVisualizations',
] as const;

const MemoizedPublicationSettingsGroupMedia = memo(PublicationSettingsGroupMedia, (previous, next) =>
    publicationGroupSectionPropsAreEqual(
        MEDIA_GROUP_FIELDS,
        ['interactiveDatasetsQuery', 'savedInteractiveDatasetsQuery'],
        previous,
        next
    )
);

export default MemoizedPublicationSettingsGroupMedia;
