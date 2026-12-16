import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import { Box, Button, FormHelperText, FormLabel, Grid, Stack, TextField } from '@mui/material';
import {
    IPublicationGroup,
    IPublicationGroupResource,
    IPublicationGroupVideo,
    IPublicationGroupViewerLink,
    IPublicationGroupVisualization,
} from '@/domains/publication/Publication.model';
import { Plus } from 'lucide-react';
import { memo } from 'react';
import usePublicationSettingsGroupForm from '@/features/PublicationSettings/hooks/usePublicationSettingsGroupForm';
import PublicationSettingsGroupMediaInteractive from './PublicationSettingsGroupMediaInteractive';
import PublicationSettingsGroupMediaList from './PublicationSettingsGroupMediaList';
import { publicationGroupSectionPropsAreEqual, type MediaDraftType } from './PublicationSettingsGroups.helpers';
import * as groupStyles from './PublicationSettingsGroups.consts';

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
    const mediaDraftType = mediaDraftTypeByGroup[groupIndex] || 'interactive';
    const selectedMediaOption = groupStyles.MEDIA_TYPE_OPTIONS.find((option) => option.value === mediaDraftType);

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
                                value={mediaDraftType}
                                onChange={(e) =>
                                    setMediaDraftTypeByGroup((prev) => ({
                                        ...prev,
                                        [groupIndex]: e.target.value as MediaDraftType,
                                    }))
                                }
                                slotProps={{ select: { native: true } }}
                            >
                                {groupStyles.MEDIA_TYPE_OPTIONS.map((option) => (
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
                                onClick={() => addMediaItem(groupIndex, mediaDraftType)}
                            >
                                Media item
                            </Button>
                        </Grid>
                        <Grid size={12}>
                            <Box sx={groupStyles.mediaHelpCardSx}>
                                <Box sx={groupStyles.mediaHelpTitleSx}>{selectedMediaOption?.label}</Box>
                                <div>{selectedMediaOption?.help}</div>
                                <Box sx={groupStyles.mediaHelpExampleSx}>{selectedMediaOption?.example}</Box>
                            </Box>
                        </Grid>
                    </Grid>

                    <PublicationSettingsGroupMediaList
                        title="Image (JPEG, PNG, etc)"
                        description="Upload or reference static image URLs with optional captions."
                        items={group.visualizations || []}
                        fields={[
                            { key: 'url', placeholder: 'Image URL' },
                            { key: 'caption', placeholder: 'Caption' },
                        ]}
                        rowAlignItems="stretch"
                        removeLabel="Remove visualization"
                        addLabel="Add Image"
                        emptyItem={{ url: '', caption: '' } as IPublicationGroupVisualization}
                        onChange={(visualizations) => updateGroup(groupIndex, { visualizations })}
                    />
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

                    <PublicationSettingsGroupMediaList
                        title="External Link Viewer (iframe)"
                        description="Use this when you already host a viewer URL (for example web Neuroglancer or web NiiVue) and want it embedded as a tab."
                        items={group.viewerLinks || []}
                        fields={[
                            { key: 'title', placeholder: 'Tab label (e.g. Neuroglancer)' },
                            { key: 'url', placeholder: 'https://my-viewer.org/session/abc123' },
                        ]}
                        rowAlignItems="center"
                        removeLabel="Remove viewer link"
                        addLabel="Add External Link"
                        emptyItem={{ title: '', url: '' } as IPublicationGroupViewerLink}
                        onChange={(viewerLinks) => updateGroup(groupIndex, { viewerLinks })}
                    />

                    <PublicationSettingsGroupMediaList
                        title="Video (MP4)"
                        description="Recommended format: MP4 (H.264) for best browser compatibility."
                        items={group.videoPlaylist || []}
                        fields={[
                            { key: 'title', placeholder: 'Title' },
                            { key: 'url', placeholder: 'https://example.com/movie.mp4' },
                        ]}
                        rowAlignItems="flex-start"
                        removeLabel="Remove movie"
                        addLabel="Add Video"
                        emptyItem={{ title: '', url: '' } as IPublicationGroupVideo}
                        footerCaption="Movies play in order and loop. MP4 with H.264 has the broadest browser support."
                        onChange={(videoPlaylist) => updateGroup(groupIndex, { videoPlaylist })}
                    />

                    <PublicationSettingsGroupMediaList
                        title="Link / Asset (Preprint, GitHub, etc)"
                        description="Examples: preprint DOI link, GitHub repository, methods notebook, or supplementary files."
                        items={group.resources || []}
                        fields={[
                            { key: 'label', placeholder: 'Label' },
                            { key: 'url', placeholder: 'https://' },
                        ]}
                        rowAlignItems="center"
                        removeLabel="Remove resource"
                        addLabel="Add Link / Asset"
                        emptyItem={{ label: '', url: '' } as IPublicationGroupResource}
                        onChange={(resources) => updateGroup(groupIndex, { resources })}
                    />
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
