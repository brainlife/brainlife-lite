import { IPublicationDetailGroup } from '@/domains/publication/Publication.model';
import { Box } from '@mui/material';
import { ChevronDown, ChevronUp } from 'lucide-react';
import * as hero from '@/features/PublicationPage/components/PublicationPageHero.consts';
import * as styles from './PublicationPagePub2.consts';
import PublicationPathTree from '@/features/PublicationPage/components/PublicationPathTree';

interface PublicationPagePub2DatasetFilesProps {
    publicationId: string | undefined;
    currentGroup: IPublicationDetailGroup;
    activeGroupTab: number;
    activeSubjectView: number;
    hasSubjectPaths: boolean;
    groupPaths: string[];
    subjectLabel: string | undefined;
    usageNotesExpanded: boolean;
    onSubjectSelect: (index: number) => void;
    onUsageNotesToggle: () => void;
}

function PublicationPagePub2DatasetFiles({
    publicationId,
    currentGroup,
    activeGroupTab,
    activeSubjectView,
    hasSubjectPaths,
    groupPaths,
    subjectLabel,
    usageNotesExpanded,
    onSubjectSelect,
    onUsageNotesToggle,
}: PublicationPagePub2DatasetFilesProps) {
    return (
        <Box component="section" sx={hero.contentSectionSx}>
            <Box sx={hero.contentSectionHeaderSx}>
                <Box component="h3" sx={styles.sectionTitleSx}>
                    Dataset Files
                </Box>
                {!!currentGroup.name && (
                    <Box component="small" sx={styles.sectionSubtitleSx}>
                        {currentGroup.name}
                    </Box>
                )}
            </Box>

            {hasSubjectPaths && !!currentGroup.subjects?.length && (
                <Box sx={styles.subjectSelectorSx}>
                    {currentGroup.subjects.map((subject, index) => (
                        <Box
                            component="button"
                            key={`${subject.label || 'subject'}-${index}`}
                            type="button"
                            sx={[styles.subjectButtonSx, index === activeSubjectView && styles.selectedPillSx]}
                            onClick={() => onSubjectSelect(index)}
                        >
                            {subject.label || `Subject ${index + 1}`}
                        </Box>
                    ))}
                </Box>
            )}

            <PublicationPathTree
                key={`${currentGroup._id || activeGroupTab}-${hasSubjectPaths ? activeSubjectView : 'group'}`}
                paths={groupPaths}
                emptyMessage={`No dataset files configured for ${currentGroup.name || 'this group'}.`}
                bucketName={currentGroup.s3bucket}
                rootPrefix={currentGroup.s3prefix}
                publicationId={publicationId}
                groupId={currentGroup._id}
                groupIndex={activeGroupTab}
                groupBySubject={currentGroup.groupBySubject}
                cohortRestrict={currentGroup.cohortRestrict}
                allowedCohorts={currentGroup.allowedCohorts}
                subjectLabel={subjectLabel}
            />

            {!!currentGroup.usageNotes && (
                <Box sx={styles.usageNotesSectionSx}>
                    <Box component="button" type="button" sx={styles.usageNotesToggleSx} onClick={onUsageNotesToggle}>
                        How to Use the Data
                        {usageNotesExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </Box>
                    {usageNotesExpanded && (
                        <Box sx={styles.usageNotesBodySx}>
                            <Box component="pre" sx={styles.usageNotesPreSx}>
                                {currentGroup.usageNotes}
                            </Box>
                        </Box>
                    )}
                </Box>
            )}
        </Box>
    );
}

export default PublicationPagePub2DatasetFiles;
