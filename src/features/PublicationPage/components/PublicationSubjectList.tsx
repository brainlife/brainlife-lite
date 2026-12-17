import type { SubjectDataset, SubjectFile } from '@/domains/publication/publicationStorage.helpers';
import type { usePublicationSubjects } from '@/features/PublicationPage/hooks/usePublicationSubjects';
import * as pb from '@/ui/pathBrowser.consts';
import { Box, CircularProgress } from '@mui/material';
import { ChevronDown, ChevronRight, Download, File, Folder, Search } from 'lucide-react';
import type { ReactNode } from 'react';
import * as treeSx from './PublicationPathTree.consts';
import {
    cohortBadgeSx,
    cohortChipSx,
    datatypeLabel,
    datatypePillSx,
    datatypeTitle,
    filterSubjectsBySearch,
    formatCount,
    formatSize,
    subjectCohorts,
    subjectDatatypes,
} from './PublicationPathTree.helpers';

interface PublicationSubjectListProps {
    subjects: Pick<
        ReturnType<typeof usePublicationSubjects>,
        | 'availableCohorts'
        | 'activeCohorts'
        | 'loadingSubjects'
        | 'subjectError'
        | 'datasetsBySubject'
        | 'datasetMetadata'
        | 'cohortMap'
        | 'expandedSubjects'
        | 'subjectFiles'
        | 'loadingSubjectFiles'
        | 'handleSubjectToggle'
        | 'handleCohortToggle'
    >;
    search: string;
    onSearchChange: (search: string) => void;
    collectionKey: string | null;
    onSubjectDownload: (subject: string, datasets: SubjectDataset[]) => void;
    renderFileActions: (file: SubjectFile) => ReactNode;
}

function PublicationSubjectList({
    subjects,
    search,
    onSearchChange,
    collectionKey,
    onSubjectDownload,
    renderFileActions,
}: PublicationSubjectListProps) {
    const {
        availableCohorts,
        activeCohorts,
        loadingSubjects,
        subjectError,
        datasetsBySubject,
        datasetMetadata,
        cohortMap,
        expandedSubjects,
        subjectFiles,
        loadingSubjectFiles,
        handleSubjectToggle: onSubjectToggle,
        handleCohortToggle: onCohortToggle,
    } = subjects;
    const visibleSubjects = filterSubjectsBySearch(datasetsBySubject, datasetMetadata, search);

    return (
        <>
            <Box sx={treeSx.toolbar}>
                <Box sx={treeSx.subjectHeading}>Datasets grouped by subject</Box>
            </Box>
            <Box component="label" sx={treeSx.search}>
                <Search size={14} />
                <Box
                    component="input"
                    sx={pb.pathBrowserSearchInputSx}
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Search subjects and datatypes"
                />
            </Box>
            {availableCohorts.length > 1 && (
                <Box sx={treeSx.cohortSelector} aria-label="Filter datasets by cohort">
                    <Box component="span" sx={treeSx.cohortSelectorLabel}>
                        Cohorts
                    </Box>
                    {availableCohorts.map((cohort) => {
                        const isActive = activeCohorts.has(cohort);
                        return (
                            <Box
                                component="button"
                                key={cohort}
                                type="button"
                                sx={cohortChipSx(cohort, isActive)}
                                onClick={() => onCohortToggle(cohort)}
                                aria-pressed={isActive}
                                title={`${isActive ? 'Hide' : 'Show'} ${cohort} files`}
                            >
                                {cohort}
                            </Box>
                        );
                    })}
                </Box>
            )}
            <Box sx={treeSx.table}>
                <Box sx={treeSx.subjectHeader}>
                    <span>Subject / file</span>
                    <span>Dataset type</span>
                    <span>Size</span>
                </Box>
                {loadingSubjects ? (
                    <Box sx={pb.pathBrowserNoticeSx}>
                        <CircularProgress size={16} color="inherit" />
                        <span>Discovering subjects...</span>
                    </Box>
                ) : visibleSubjects.length === 0 ? (
                    <Box sx={pb.pathBrowserNoticeSx}>
                        {subjectError || 'No dataset folders with subject metadata were found.'}
                    </Box>
                ) : (
                    visibleSubjects.map(([subject, datasets], subjectIndex) => {
                        const expanded = !!expandedSubjects[subject];
                        const files = subjectFiles[subject] || [];
                        return (
                            <Box sx={subjectIndex > 0 ? treeSx.followingSubjectGroup : undefined} key={subject}>
                                <Box sx={treeSx.subjectRow}>
                                    <Box sx={treeSx.subjectName}>
                                        <Box
                                            component="button"
                                            type="button"
                                            sx={treeSx.subjectFolderItem}
                                            onClick={() => onSubjectToggle(subject, datasets)}
                                            aria-expanded={expanded}
                                        >
                                            {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                            <Folder size={14} />
                                            <Box component="span" sx={pb.pathBrowserItemLabelSx}>
                                                Subject: {subject}
                                            </Box>
                                            {subjectCohorts(datasets, cohortMap).map((cohort) => (
                                                <Box
                                                    component="span"
                                                    sx={cohortBadgeSx(cohort)}
                                                    key={cohort}
                                                    title={`Cohort: ${cohort}`}
                                                >
                                                    {cohort}
                                                </Box>
                                            ))}
                                        </Box>
                                        <Box
                                            component="button"
                                            type="button"
                                            sx={treeSx.download}
                                            title={`Download subject ${subject}`}
                                            aria-label={`Download subject ${subject}`}
                                            disabled={collectionKey !== null}
                                            onClick={() => onSubjectDownload(subject, datasets)}
                                        >
                                            {collectionKey === `subject:${subject}` ? (
                                                <CircularProgress size={12} color="inherit" />
                                            ) : (
                                                <Download size={14} />
                                            )}
                                        </Box>
                                    </Box>
                                    <Box component="span" sx={treeSx.datatypeList}>
                                        {subjectDatatypes(datasets, datasetMetadata).map((datatype) => (
                                            <Box
                                                component="span"
                                                sx={datatypePillSx(datatype)}
                                                key={datatype}
                                                title={datatypeTitle(datatype)}
                                            >
                                                {datatypeLabel(datatype)}
                                            </Box>
                                        ))}
                                    </Box>
                                    <Box component="span" sx={treeSx.subjectCount}>
                                        {files.length > 0
                                            ? formatCount(files.length, 'file')
                                            : formatCount(datasets.length, 'dataset')}
                                    </Box>
                                </Box>
                                {expanded &&
                                    (loadingSubjectFiles[subject] ? (
                                        <Box sx={treeSx.subjectChildNotice}>
                                            <CircularProgress size={16} color="inherit" />
                                            <span>Loading files...</span>
                                        </Box>
                                    ) : files.length === 0 ? (
                                        <Box sx={treeSx.subjectChildNotice}>No files found.</Box>
                                    ) : (
                                        files.map((file) => (
                                            <Box sx={treeSx.subjectChildRow} key={file.key}>
                                                <Box sx={treeSx.subjectName}>
                                                    <Box component="span" sx={pb.pathBrowserItemSx}>
                                                        <File size={14} />
                                                        <Box
                                                            component="span"
                                                            title={file.key}
                                                            sx={pb.pathBrowserItemLabelSx}
                                                        >
                                                            {file.name}
                                                        </Box>
                                                    </Box>
                                                    {renderFileActions(file)}
                                                </Box>
                                                <Box component="span" sx={treeSx.datatypeCell}>
                                                    {file.datatype ? (
                                                        <Box
                                                            component="span"
                                                            sx={datatypePillSx(file.datatype)}
                                                            title={datatypeTitle(file.datatype, file.datatypeTags)}
                                                        >
                                                            {datatypeLabel(file.datatype)}
                                                        </Box>
                                                    ) : (
                                                        <Box component="span" sx={treeSx.datatypeEmpty}>
                                                            Unknown
                                                        </Box>
                                                    )}
                                                </Box>
                                                <Box component="span" sx={treeSx.subjectCount}>
                                                    {formatSize(file.size)}
                                                </Box>
                                            </Box>
                                        ))
                                    ))}
                            </Box>
                        );
                    })
                )}
            </Box>
            {subjectError && visibleSubjects.length > 0 && <Box sx={treeSx.warning}>{subjectError}</Box>}
        </>
    );
}

export default PublicationSubjectList;
