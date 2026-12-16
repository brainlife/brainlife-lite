import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import {
    Box,
    Checkbox,
    FormControlLabel,
    FormHelperText,
    FormLabel,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { IPublicationGroup } from '@/domains/publication/Publication.model';
import { memo } from 'react';
import usePublicationSettingsGroupForm from '@/features/PublicationSettings/hooks/usePublicationSettingsGroupForm';
import { publicationGroupSectionPropsAreEqual } from './PublicationSettingsGroups.helpers';
import PublicS3PathBrowser from './PublicS3PathBrowser';
import PublicationSettingsGroupSubjectTabs from './PublicationSettingsGroupSubjectTabs';
import * as groupStyles from './PublicationSettingsGroups.consts';

type GroupFormState = ReturnType<typeof usePublicationSettingsGroupForm>;

interface PublicationSettingsGroupDataProps
    extends Pick<
        GroupFormState,
        | 'group'
        | 'cohortChoices'
        | 'cohortSummaryQuery'
        | 'subjects'
        | 'activeSubject'
        | 'activeSubjectIndex'
        | 'setActiveSubjectTabByGroup'
        | 'updateSubject'
        | 'addSubject'
        | 'removeSubject'
    > {
    groupIndex: number;
    updateGroup: (index: number, patch: Partial<IPublicationGroup>) => void;
}

function parseLines(text: string) {
    return text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
}

function PublicationSettingsGroupData({
    groupIndex,
    updateGroup,
    group,
    cohortChoices,
    cohortSummaryQuery,
    subjects,
    activeSubject,
    activeSubjectIndex,
    setActiveSubjectTabByGroup,
    updateSubject,
    addSubject,
    removeSubject,
}: PublicationSettingsGroupDataProps) {
    return (
        <EditFormSection title="Data" description="Files and usage notes for this group." showDivider={false}>
            <PageSection layout="dualColumn">
                <Box>
                    <FormLabel>Files</FormLabel>
                    <FormHelperText sx={{ mx: 0 }}>
                        Use one shared file list or organize files into subject tabs.
                    </FormHelperText>
                </Box>
                <Box>
                    {cohortChoices.length > 0 && (
                        <Box sx={{ maxWidth: 520, mb: 4, mt: 1 }}>
                            <TextField
                                select
                                fullWidth
                                size="small"
                                label="Cohorts to publish"
                                value={group.cohortRestrict ? 'restrict' : 'all'}
                                onChange={(event) =>
                                    updateGroup(groupIndex, {
                                        cohortRestrict: event.target.value === 'restrict',
                                    })
                                }
                            >
                                <MenuItem value="all">All cohorts</MenuItem>
                                <MenuItem value="restrict">Only selected cohorts</MenuItem>
                            </TextField>
                            <Stack direction="row" spacing={4} useFlexGap sx={{ mt: 2, flexWrap: 'wrap' }}>
                                {cohortChoices.map(([cohort, count]) => (
                                    <FormControlLabel
                                        key={cohort}
                                        disabled={!group.cohortRestrict}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={(group.allowedCohorts || []).includes(cohort)}
                                                onChange={(event) => {
                                                    const allowed = new Set(group.allowedCohorts || []);
                                                    if (event.target.checked) allowed.add(cohort);
                                                    else allowed.delete(cohort);
                                                    updateGroup(groupIndex, {
                                                        allowedCohorts: Array.from(allowed),
                                                    });
                                                }}
                                            />
                                        }
                                        label={count === null ? cohort : `${cohort} (${count})`}
                                    />
                                ))}
                            </Stack>
                            {cohortSummaryQuery.isError && (
                                <Typography variant="caption" color="warning.dark" sx={{ display: 'block', mt: 1 }}>
                                    Project cohort counts could not be loaded. Saved cohort choices remain available.
                                </Typography>
                            )}
                            <Typography
                                variant="caption"
                                color={
                                    group.cohortRestrict && !group.allowedCohorts?.length
                                        ? 'error.main'
                                        : 'text.secondary'
                                }
                                sx={{ display: 'block', mt: 1 }}
                            >
                                {group.cohortRestrict
                                    ? group.allowedCohorts?.length
                                        ? 'Only checked cohorts appear in the public dataset tree.'
                                        : 'No cohorts selected. Cohort-tagged datasets will be hidden.'
                                    : 'Every cohort in this project is published.'}
                            </Typography>
                        </Box>
                    )}
                    <Box sx={{ maxWidth: 520, mb: 3, mt: 1 }}>
                        <TextField
                            select
                            fullWidth
                            size="small"
                            label="File organization"
                            value={group.groupBySubject ? 'subject' : 'flat'}
                            onChange={(event) =>
                                updateGroup(groupIndex, {
                                    groupBySubject: event.target.value === 'subject',
                                })
                            }
                        >
                            <MenuItem value="flat">Shared file list</MenuItem>
                            <MenuItem value="subject">Organize by subject</MenuItem>
                        </TextField>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                            Organization changes how files are presented, not which files are published.
                        </Typography>
                    </Box>
                    <Paper elevation={0} sx={{ backgroundColor: 'surfaceMuted', padding: 2 }}>
                        <PublicationSettingsGroupSubjectTabs
                            subjects={subjects}
                            selectedSubjectIndex={activeSubjectIndex}
                            onSelectSubject={(subjectIndex) =>
                                setActiveSubjectTabByGroup((current) => ({
                                    ...current,
                                    [groupIndex]: subjectIndex,
                                }))
                            }
                            onAddSubject={() => addSubject(groupIndex)}
                            onRemoveSubject={(subjectIndex) => removeSubject(groupIndex, subjectIndex)}
                        />
                        {subjects.length > 0 && activeSubject ? (
                            <Box sx={groupStyles.subjectTabsWrapSx}>
                                <Box sx={groupStyles.subjectPaneHeaderSx}>
                                    <TextField
                                        size="small"
                                        value={activeSubject.label || ''}
                                        placeholder={`Subject label (e.g. Subject ${activeSubjectIndex + 1})`}
                                        slotProps={{
                                            htmlInput: {
                                                'aria-label': 'Subject label',
                                            },
                                        }}
                                        onChange={(event) =>
                                            updateSubject(groupIndex, activeSubjectIndex, {
                                                label: event.target.value,
                                            })
                                        }
                                        sx={{ width: 240 }}
                                    />
                                    <Box component="span" sx={groupStyles.subjectPathCountSx}>
                                        {activeSubject.paths?.length
                                            ? `${activeSubject.paths.length} item(s) selected`
                                            : 'No files selected'}
                                    </Box>
                                </Box>
                                <Box sx={groupStyles.subjectPaneBodySx}>
                                    {!!group.s3bucket && !!group.s3prefix ? (
                                        <PublicS3PathBrowser
                                            key={`${groupIndex}-${activeSubjectIndex}`}
                                            bucketName={group.s3bucket || 'apex-connects'}
                                            rootPrefix={group.s3prefix || ''}
                                            selectedPaths={activeSubject.paths || []}
                                            onChange={(paths) =>
                                                updateSubject(groupIndex, activeSubjectIndex, { paths })
                                            }
                                        />
                                    ) : (
                                        <Box sx={groupStyles.datasetPlaceholderSx}>
                                            Set the S3 bucket and prefix to browse public files for this subject.
                                        </Box>
                                    )}
                                    <TextField
                                        fullWidth
                                        size="small"
                                        multiline
                                        minRows={4}
                                        placeholder="One path per line"
                                        value={(activeSubject.paths || []).join('\n')}
                                        onChange={(event) =>
                                            updateSubject(groupIndex, activeSubjectIndex, {
                                                paths: parseLines(event.target.value),
                                            })
                                        }
                                        sx={{ mt: 3 }}
                                    />
                                </Box>
                            </Box>
                        ) : (
                            <>
                                {!!group.s3bucket && !!group.s3prefix ? (
                                    <PublicS3PathBrowser
                                        bucketName={group.s3bucket || 'apex-connects'}
                                        rootPrefix={group.s3prefix || ''}
                                        selectedPaths={group.selectedPaths || []}
                                        onChange={(paths) =>
                                            updateGroup(groupIndex, {
                                                selectedPaths: paths,
                                            })
                                        }
                                    />
                                ) : (
                                    <Box sx={groupStyles.datasetPlaceholderSx}>
                                        Set the S3 bucket and prefix to browse public files for this group.
                                    </Box>
                                )}
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
                                    Select files directly, or add subjects to organize paths into public tabs.
                                </Typography>
                                <TextField
                                    fullWidth
                                    size="small"
                                    multiline
                                    minRows={4}
                                    maxRows={10}
                                    placeholder="One path per line"
                                    value={(group.selectedPaths || []).join('\n')}
                                    onChange={(event) =>
                                        updateGroup(groupIndex, {
                                            selectedPaths: parseLines(event.target.value),
                                        })
                                    }
                                    sx={{ mt: 3 }}
                                />
                            </>
                        )}
                    </Paper>
                </Box>
                <FormLabel>Usage notes</FormLabel>
                <TextField
                    fullWidth
                    size="small"
                    multiline
                    minRows={4}
                    placeholder="Describe how to work with this dataset."
                    value={group.usageNotes || ''}
                    onChange={(e) =>
                        updateGroup(groupIndex, {
                            usageNotes: e.target.value,
                        })
                    }
                />
            </PageSection>
        </EditFormSection>
    );
}

const DATA_GROUP_FIELDS = [
    'cohortRestrict',
    'allowedCohorts',
    'groupBySubject',
    's3bucket',
    's3prefix',
    'selectedPaths',
    'usageNotes',
] as const;

const MemoizedPublicationSettingsGroupData = memo(PublicationSettingsGroupData, (previous, next) =>
    publicationGroupSectionPropsAreEqual(DATA_GROUP_FIELDS, ['cohortSummaryQuery'], previous, next)
);

export default MemoizedPublicationSettingsGroupData;
