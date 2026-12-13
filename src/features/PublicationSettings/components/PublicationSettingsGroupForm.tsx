import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import { Box, FormHelperText, FormLabel, Stack, TextField } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { IPublicationDetail, IPublicationGroup } from '@/domains/publication/Publication.model';
import { useCallback, useRef } from 'react';
import usePublicationSettingsGroupForm from '@/features/PublicationSettings/hooks/usePublicationSettingsGroupForm';
import PublicationSettingsGroupData from './PublicationSettingsGroupData';
import PublicationSettingsGroupMedia from './PublicationSettingsGroupMedia';
import PublicationSettingsGroupPeople from './PublicationSettingsGroupPeople';

interface PublicationSettingsGroupFormProps {
    publication: IPublicationDetail;
    groupIndex: number;
    updateGroup: (index: number, patch: Partial<IPublicationGroup>) => void;
}

function PublicationSettingsGroupForm({
    publication,
    groupIndex,
    updateGroup: updateGroupFromProps,
}: PublicationSettingsGroupFormProps) {
    const updateGroupFromPropsRef = useRef(updateGroupFromProps);
    updateGroupFromPropsRef.current = updateGroupFromProps;
    const updateGroup = useCallback((index: number, patch: Partial<IPublicationGroup>) => {
        updateGroupFromPropsRef.current(index, patch);
    }, []);
    const formState = usePublicationSettingsGroupForm(publication, groupIndex, updateGroup);
    const { group, isBrainlifeAdmin } = formState;

    return (
        <Stack spacing={2}>
            <EditFormSection
                title="Overview"
                description="Name, storage, and description for this group."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <FormLabel>Group name</FormLabel>
                    <TextField
                        fullWidth
                        size="small"
                        value={group.name || ''}
                        onChange={(event) => updateGroup(groupIndex, { name: event.target.value })}
                        placeholder="PS-OCT"
                    />
                    <FormLabel>Short description</FormLabel>
                    <TextField
                        fullWidth
                        size="small"
                        multiline
                        minRows={2}
                        value={group.desc || ''}
                        onChange={(event) => updateGroup(groupIndex, { desc: event.target.value })}
                    />
                    <FormLabel>Detailed description</FormLabel>
                    <TextField
                        fullWidth
                        size="small"
                        multiline
                        minRows={5}
                        value={group.readme || ''}
                        onChange={(event) => updateGroup(groupIndex, { readme: event.target.value })}
                    />
                    <Box
                        sx={{
                            gridColumn: '1 / -1',
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', md: 'subgrid' },
                            columnGap: 2,
                            rowGap: 2,
                            alignItems: 'start',
                            bgcolor: (theme) => alpha(theme.palette.warning.light, 0.15),
                            borderRadius: 1,
                            p: 2,
                        }}
                    >
                        <Box>
                            <FormLabel>Storage (admin only)</FormLabel>
                            <FormHelperText sx={{ mx: 0 }}>
                                {isBrainlifeAdmin
                                    ? 'Bucket and prefix for this group. brainlife.io admin only.'
                                    : 'Storage is managed by a brainlife administrator.'}
                            </FormHelperText>
                        </Box>
                        <Stack spacing={2}>
                            <TextField
                                fullWidth
                                size="small"
                                label="S3 bucket"
                                disabled={!isBrainlifeAdmin}
                                value={group.s3bucket || ''}
                                onChange={(event) =>
                                    updateGroup(groupIndex, {
                                        s3bucket: event.target.value,
                                    })
                                }
                                placeholder="apex-connects"
                            />
                            <TextField
                                fullWidth
                                size="small"
                                disabled={!isBrainlifeAdmin}
                                label="S3 prefix"
                                value={group.s3prefix || ''}
                                onChange={(event) =>
                                    updateGroup(groupIndex, {
                                        s3prefix: event.target.value,
                                    })
                                }
                                placeholder="CMC/dMRI/"
                            />
                        </Stack>
                    </Box>
                </PageSection>
            </EditFormSection>
            <PublicationSettingsGroupPeople
                groupIndex={groupIndex}
                updateGroup={updateGroup}
                group={formState.group}
                affiliationMenuAnchor={formState.affiliationMenuAnchor}
                setAffiliationMenuAnchor={formState.setAffiliationMenuAnchor}
                affiliationMenuKey={formState.affiliationMenuKey}
                setAffiliationMenuKey={formState.setAffiliationMenuKey}
            />
            <PublicationSettingsGroupData
                groupIndex={groupIndex}
                updateGroup={updateGroup}
                group={formState.group}
                cohortChoices={formState.cohortChoices}
                cohortSummaryQuery={formState.cohortSummaryQuery}
                subjects={formState.subjects}
                activeSubject={formState.activeSubject}
                activeSubjectIndex={formState.activeSubjectIndex}
                setActiveSubjectTabByGroup={formState.setActiveSubjectTabByGroup}
                updateSubject={formState.updateSubject}
                addSubject={formState.addSubject}
                removeSubject={formState.removeSubject}
            />
            <PublicationSettingsGroupMedia
                groupIndex={groupIndex}
                updateGroup={updateGroup}
                group={formState.group}
                mediaDraftTypeByGroup={formState.mediaDraftTypeByGroup}
                setMediaDraftTypeByGroup={formState.setMediaDraftTypeByGroup}
                addMediaItem={formState.addMediaItem}
                interactiveAddOpenByGroup={formState.interactiveAddOpenByGroup}
                setInteractiveAddOpenByGroup={formState.setInteractiveAddOpenByGroup}
                interactiveAddDatasetIdByGroup={formState.interactiveAddDatasetIdByGroup}
                setInteractiveAddDatasetIdByGroup={formState.setInteractiveAddDatasetIdByGroup}
                interactiveDatasetsQuery={formState.interactiveDatasetsQuery}
                interactiveDatasetsByDatatype={formState.interactiveDatasetsByDatatype}
                availableInteractiveDatasets={formState.availableInteractiveDatasets}
                onInteractiveDatasetChosen={formState.onInteractiveDatasetChosen}
                interactiveDatatypeLoadingById={formState.interactiveDatatypeLoadingById}
                interactiveDatatypeErrorById={formState.interactiveDatatypeErrorById}
                interactiveDatasetById={formState.interactiveDatasetById}
                interactiveViewerOptionsForGroup={formState.interactiveViewerOptionsForGroup}
                addInteractiveViewerFromDataset={formState.addInteractiveViewerFromDataset}
                savedInteractiveDatasetsQuery={formState.savedInteractiveDatasetsQuery}
            />
        </Stack>
    );
}

export default PublicationSettingsGroupForm;
