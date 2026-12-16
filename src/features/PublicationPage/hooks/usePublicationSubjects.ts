import {
    fetchDatasetCohortsByIds,
    fetchDatasetMetadataByIds,
    type DatasetMetadata,
} from '@/domains/dataset/datasetMetadata';
import { useEffect, useMemo, useState } from 'react';
import {
    canonicalCohortName,
    datasetIdFromKey,
    sortCohorts,
    type RootEntry,
    type S3Level,
    type SubjectDataset,
    type SubjectFile,
} from '@/domains/publication/publicationStorage.helpers';

export interface UsePublicationSubjectsOptions {
    paths: unknown[];
    rootEntries: RootEntry[];
    loadLevel: (prefix: string, signal?: AbortSignal) => Promise<S3Level>;
    isEnabled: boolean;
    cohortRestrict: boolean;
    allowedCohorts: string[];
}

export function usePublicationSubjects({
    paths,
    rootEntries,
    loadLevel,
    isEnabled,
    cohortRestrict,
    allowedCohorts,
}: UsePublicationSubjectsOptions) {
    const [subjectDatasets, setSubjectDatasets] = useState<SubjectDataset[]>([]);
    const [datasetMetadata, setDatasetMetadata] = useState<Record<string, DatasetMetadata>>({});
    const [cohortMap, setCohortMap] = useState<Record<string, string>>({});
    const [selectedCohorts, setSelectedCohorts] = useState<string[] | null>(null);
    const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({});
    const [subjectFiles, setSubjectFiles] = useState<Record<string, SubjectFile[]>>({});
    const [loadingSubjects, setLoadingSubjects] = useState(false);
    const [loadingSubjectFiles, setLoadingSubjectFiles] = useState<Record<string, boolean>>({});
    const [subjectError, setSubjectError] = useState<string | null>(null);

    useEffect(() => {
        setExpandedSubjects({});
        setSubjectFiles({});
    }, [paths]);

    useEffect(() => {
        setSelectedCohorts(null);
        setExpandedSubjects({});
        setSubjectFiles({});
    }, [allowedCohorts, cohortRestrict]);

    useEffect(() => {
        if (!isEnabled || rootEntries.length === 0) {
            setSubjectDatasets([]);
            setDatasetMetadata({});
            setSubjectError(null);
            return;
        }

        let cancelled = false;
        const discoverSubjects = async () => {
            setLoadingSubjects(true);
            setSubjectError(null);
            const discovered = new Map<string, SubjectDataset>();
            try {
                const queue = rootEntries.filter((entry) => entry.isFolder).map((entry) => ({ entry, depth: 0 }));
                while (queue.length > 0 && !cancelled) {
                    const batch = queue.splice(0, 12);
                    await Promise.all(
                        batch.map(async ({ entry, depth }) => {
                            const datasetId = datasetIdFromKey(entry.key);
                            if (datasetId) {
                                discovered.set(datasetId, { ...entry, datasetId });
                                return;
                            }
                            if (depth >= 3) return;
                            const level = await loadLevel(entry.key);
                            level.folders.forEach((folder) => queue.push({ entry: folder, depth: depth + 1 }));
                        })
                    );
                }

                if (cancelled) return;
                const datasets = Array.from(discovered.values());
                setSubjectDatasets(datasets);
                const metadata: Record<string, DatasetMetadata> = {};
                const cohorts: Record<string, string> = {};
                const datasetIds = datasets.map((dataset) => dataset.datasetId);
                for (let offset = 0; offset < datasetIds.length; offset += 2000) {
                    const chunk = datasetIds.slice(offset, offset + 2000);
                    const [metadataResult, cohortResult] = await Promise.allSettled([
                        fetchDatasetMetadataByIds(chunk),
                        fetchDatasetCohortsByIds(chunk),
                    ]);
                    if (metadataResult.status === 'fulfilled') {
                        const byDataset = metadataResult.value;
                        Object.assign(metadata, byDataset);
                        Object.entries(byDataset).forEach(([datasetId, dataset]) => {
                            if (dataset.cohort) cohorts[datasetId] = canonicalCohortName(dataset.cohort);
                        });
                    } else {
                        throw metadataResult.reason;
                    }
                    if (cohortResult.status === 'fulfilled') {
                        Object.entries(cohortResult.value).forEach(([datasetId, cohort]) => {
                            cohorts[datasetId] = canonicalCohortName(cohort);
                        });
                    }
                }
                if (!cancelled) {
                    setDatasetMetadata(metadata);
                    setCohortMap(cohorts);
                }
            } catch (caught) {
                if (!cancelled) {
                    setSubjectDatasets(Array.from(discovered.values()));
                    setSubjectError(caught instanceof Error ? caught.message : 'Subject metadata could not be loaded.');
                }
            } finally {
                if (!cancelled) setLoadingSubjects(false);
            }
        };

        void discoverSubjects();
        return () => {
            cancelled = true;
        };
    }, [isEnabled, loadLevel, rootEntries]);

    const availableCohorts = useMemo(() => {
        const configured = cohortRestrict ? new Set(allowedCohorts.map(canonicalCohortName)) : null;
        return sortCohorts(
            Array.from(
                new Set(
                    subjectDatasets
                        .map((dataset) => cohortMap[dataset.datasetId])
                        .filter((cohort): cohort is string => !!cohort && (!configured || configured.has(cohort)))
                )
            )
        );
    }, [allowedCohorts, cohortMap, cohortRestrict, subjectDatasets]);

    const activeCohorts = useMemo(
        () => new Set(selectedCohorts ?? availableCohorts),
        [availableCohorts, selectedCohorts]
    );

    const datasetsBySubject = useMemo(() => {
        const grouped = new Map<string, SubjectDataset[]>();
        subjectDatasets.forEach((dataset) => {
            const cohort = cohortMap[dataset.datasetId];
            if (cohortRestrict && !cohort) return;
            if (cohort && !activeCohorts.has(cohort)) return;
            const subject = datasetMetadata[dataset.datasetId]?.subject || '(unknown)';
            grouped.set(subject, [...(grouped.get(subject) || []), dataset]);
        });
        return Array.from(grouped.entries()).sort(([left], [right]) =>
            left.localeCompare(right, undefined, { numeric: true })
        );
    }, [activeCohorts, cohortMap, cohortRestrict, datasetMetadata, subjectDatasets]);

    const loadFilesForSubject = async (subject: string, datasets: SubjectDataset[]) => {
        if (subjectFiles[subject] || loadingSubjectFiles[subject]) return;
        setLoadingSubjectFiles((current) => ({ ...current, [subject]: true }));
        try {
            const files: SubjectFile[] = [];
            const queue = datasets.map((dataset) => ({
                prefix: dataset.key,
                datasetId: dataset.datasetId,
                depth: 0,
            }));
            while (queue.length > 0) {
                const batch = queue.splice(0, 12);
                await Promise.all(
                    batch.map(async ({ prefix, datasetId, depth }) => {
                        if (depth > 6) return;
                        const level = await loadLevel(prefix);
                        const metadata = datasetMetadata[datasetId];
                        level.files.forEach((file) =>
                            files.push({
                                ...file,
                                datasetId,
                                datatype: metadata?.datatype,
                                datatypeTags: metadata?.datatype_tags,
                            })
                        );
                        level.folders.forEach((folder) =>
                            queue.push({ prefix: folder.key, datasetId, depth: depth + 1 })
                        );
                    })
                );
            }
            files.sort((left, right) => {
                const datatypeOrder = (left.datatype || '\uffff').localeCompare(right.datatype || '\uffff');
                return datatypeOrder || left.name.localeCompare(right.name);
            });
            setSubjectFiles((current) => ({ ...current, [subject]: files }));
        } catch (caught) {
            setSubjectError(caught instanceof Error ? caught.message : `Files for subject ${subject} could not load.`);
        } finally {
            setLoadingSubjectFiles((current) => ({ ...current, [subject]: false }));
        }
    };

    const handleSubjectToggle = (subject: string, datasets: SubjectDataset[]) => {
        const willExpand = !expandedSubjects[subject];
        setExpandedSubjects((current) => ({ ...current, [subject]: willExpand }));
        if (willExpand) void loadFilesForSubject(subject, datasets);
    };

    const handleCohortToggle = (cohort: string) => {
        const current = selectedCohorts ?? availableCohorts;
        const next = current.includes(cohort)
            ? current.filter((candidate) => candidate !== cohort)
            : [...current, cohort];
        setSelectedCohorts(sortCohorts(next));
        setExpandedSubjects({});
        setSubjectFiles({});
    };

    return {
        loadingSubjects,
        subjectError,
        datasetMetadata,
        cohortMap,
        availableCohorts,
        activeCohorts,
        datasetsBySubject,
        expandedSubjects,
        subjectFiles,
        loadingSubjectFiles,
        handleSubjectToggle,
        handleCohortToggle,
    };
}
