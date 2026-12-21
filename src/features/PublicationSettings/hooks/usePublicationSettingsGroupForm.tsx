import { useAuth } from '@/app/AuthContext';
import { IDataType } from '@/domains/datatype/Datatype.model';
import {
    IPublicationDetail,
    IPublicationGroup,
    IPublicationGroupSubject,
} from '@/domains/publication/Publication.model';
import {
    buildInteractiveVisualization,
    buildMediaItemPatch,
    canPublishInteractiveDataset,
    groupDatasetsByDatatype,
    mergeDatasetsById,
    needsNiivueRegistry,
    resolveInteractiveStorage,
    savedInteractiveDatasetIds,
    sortCohortChoices,
    viewerOptionsForDatatype,
} from '@/features/PublicationSettings/components/publicationGroupMedia.helpers';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { datasetQueries, type InteractiveDataset } from '@/domains/dataset/datasetQueries';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import {
    emptyGroup,
    interactiveDatasetDatatypeId,
    interactiveDatasetDatatypeName,
    interactiveDatasetLabel,
    type MediaDraftType,
} from '@/features/PublicationSettings/components/PublicationSettingsGroups.helpers';

function usePublicationSettingsGroupForm(
    publication: IPublicationDetail,
    groupIndex: number,
    updateGroup: (index: number, patch: Partial<IPublicationGroup>) => void
) {
    const { auth } = useAuth();
    const isBrainlifeAdmin = auth.payload.scopes?.warehouse?.includes('admin') ?? false;
    const [mediaDraftTypeByGroup, setMediaDraftTypeByGroup] = useState<Record<number, MediaDraftType>>({});
    const [interactiveAddOpenByGroup, setInteractiveAddOpenByGroup] = useState<Record<number, boolean>>({});
    const [interactiveAddDatasetIdByGroup, setInteractiveAddDatasetIdByGroup] = useState<Record<number, string>>({});
    const [activeSubjectTabByGroup, setActiveSubjectTabByGroup] = useState<Record<number, number>>({});
    const [affiliationMenuAnchor, setAffiliationMenuAnchor] = useState<HTMLElement | null>(null);
    const [affiliationMenuKey, setAffiliationMenuKey] = useState<string | null>(null);

    const group = publication.groups?.[groupIndex] || emptyGroup();
    const groupRef = useRef(group);
    groupRef.current = group;
    const subjects = group.subjects || [];
    const activeSubjectIndex = Math.min(activeSubjectTabByGroup[groupIndex] || 0, Math.max(0, subjects.length - 1));
    const activeSubject = subjects[activeSubjectIndex];

    const publicationProjectId = useMemo(() => {
        if (!publication.project) return undefined;
        if (typeof publication.project === 'string') return publication.project;
        return publication.project._id;
    }, [publication.project]);

    const cohortSummaryQuery = useQuery(datasetQueries.cohortSummary(publicationProjectId));

    const cohortCounts = cohortSummaryQuery.data?.counts;
    const savedCohortsKey = JSON.stringify(
        (publication.groups || []).flatMap((publicationGroup) => publicationGroup.allowedCohorts || [])
    );
    const cohortChoices = useMemo(
        () => sortCohortChoices(cohortCounts || {}, JSON.parse(savedCohortsKey) as string[]),
        [cohortCounts, savedCohortsKey]
    );

    const savedDatasetIds = useMemo(() => savedInteractiveDatasetIds(publication.groups || []), [publication.groups]);

    const shouldLoadInteractiveDatasets = Object.values(interactiveAddOpenByGroup).some(Boolean);

    const interactiveDatasetsQuery = useQuery({
        ...datasetQueries.interactiveDatasets(publicationProjectId),
        enabled: !!publicationProjectId && shouldLoadInteractiveDatasets,
    });

    const savedInteractiveDatasetsQuery = useQuery(datasetQueries.interactiveDatasetsByIds(savedDatasetIds));

    const availableInteractiveDatasets = useMemo(
        () =>
            (interactiveDatasetsQuery.data || []).filter(
                (dataset) => !!dataset._id && !!dataset.datatype && canPublishInteractiveDataset(dataset)
            ),
        [interactiveDatasetsQuery.data]
    );

    const interactiveDatasets = useMemo(
        () => mergeDatasetsById(savedInteractiveDatasetsQuery.data || [], availableInteractiveDatasets),
        [availableInteractiveDatasets, savedInteractiveDatasetsQuery.data]
    );

    const interactiveDatasetById = useMemo(() => {
        const byId = new Map<string, InteractiveDataset>();
        interactiveDatasets.forEach((dataset) => {
            if (dataset._id) byId.set(dataset._id, dataset);
        });
        return byId;
    }, [interactiveDatasets]);

    const interactiveDatasetsByDatatype = useMemo(
        () =>
            groupDatasetsByDatatype(
                availableInteractiveDatasets,
                interactiveDatasetDatatypeName,
                interactiveDatasetLabel
            ),
        [availableInteractiveDatasets]
    );

    const selectedInteractiveDatatypeIds = useMemo(
        () =>
            Array.from(
                new Set(
                    Object.values(interactiveAddDatasetIdByGroup)
                        .map((datasetId) => interactiveDatasetDatatypeId(interactiveDatasetById.get(datasetId || '')))
                        .filter(Boolean)
                )
            ),
        [interactiveAddDatasetIdByGroup, interactiveDatasetById]
    );

    const interactiveDatatypeQueries = useQueries({
        queries: selectedInteractiveDatatypeIds.map((datatypeId) => datatypeQueries.withVisualizers(datatypeId)),
    });

    const interactiveDatatypeById = useMemo(() => {
        const byId = new Map<string, IDataType>();
        interactiveDatatypeQueries.forEach((query, index) => {
            if (query.data) byId.set(selectedInteractiveDatatypeIds[index], query.data);
        });
        return byId;
    }, [interactiveDatatypeQueries, selectedInteractiveDatatypeIds]);

    const interactiveUiRegistryQuery = useQuery({
        ...datatypeQueries.visualizers(),
        enabled: needsNiivueRegistry(Array.from(interactiveDatatypeById.values())),
        staleTime: 10 * 60 * 1000,
    });

    const interactiveDatatypeLoadingById = new Map(
        selectedInteractiveDatatypeIds.map((datatypeId, index) => [
            datatypeId,
            interactiveDatatypeQueries[index]?.isLoading || false,
        ])
    );

    const interactiveDatatypeErrorById = new Map(
        selectedInteractiveDatatypeIds.map((datatypeId, index) => [
            datatypeId,
            interactiveDatatypeQueries[index]?.isError || false,
        ])
    );

    const interactiveDatasetByIdRef = useRef(interactiveDatasetById);
    interactiveDatasetByIdRef.current = interactiveDatasetById;
    const interactiveDatatypeByIdRef = useRef(interactiveDatatypeById);
    interactiveDatatypeByIdRef.current = interactiveDatatypeById;
    const interactiveUiRegistryRef = useRef(interactiveUiRegistryQuery.data);
    interactiveUiRegistryRef.current = interactiveUiRegistryQuery.data;

    const interactiveViewerOptionsForGroup = useCallback(
        (selectedGroupIndex: number) => {
            const dataset = interactiveDatasetByIdRef.current.get(
                interactiveAddDatasetIdByGroup[selectedGroupIndex] || ''
            );
            const datatype = interactiveDatatypeByIdRef.current.get(interactiveDatasetDatatypeId(dataset));
            return viewerOptionsForDatatype(datatype, interactiveUiRegistryRef.current || []);
        },
        [interactiveAddDatasetIdByGroup]
    );

    const addSubject = useCallback(
        (selectedGroupIndex: number) => {
            const subjectsForGroup = [...(groupRef.current.subjects || []), { label: '', paths: [] }];
            updateGroup(selectedGroupIndex, { subjects: subjectsForGroup });
            setActiveSubjectTabByGroup((current) => ({
                ...current,
                [selectedGroupIndex]: subjectsForGroup.length - 1,
            }));
        },
        [updateGroup]
    );

    const updateSubject = useCallback(
        (selectedGroupIndex: number, subjectIndex: number, patch: Partial<IPublicationGroupSubject>) => {
            const subjectsForGroup = [...(groupRef.current.subjects || [])];
            subjectsForGroup[subjectIndex] = { ...subjectsForGroup[subjectIndex], ...patch };
            updateGroup(selectedGroupIndex, { subjects: subjectsForGroup });
        },
        [updateGroup]
    );

    const removeSubject = useCallback(
        (selectedGroupIndex: number, subjectIndex: number) => {
            const subjectsForGroup = [...(groupRef.current.subjects || [])];
            subjectsForGroup.splice(subjectIndex, 1);
            updateGroup(selectedGroupIndex, { subjects: subjectsForGroup });
            setActiveSubjectTabByGroup((current) => {
                const currentIndex = current[selectedGroupIndex] || 0;
                const nextIndex =
                    subjectIndex < currentIndex
                        ? currentIndex - 1
                        : Math.min(currentIndex, Math.max(0, subjectsForGroup.length - 1));
                return {
                    ...current,
                    [selectedGroupIndex]: nextIndex,
                };
            });
        },
        [updateGroup]
    );

    const addMediaItem = useCallback(
        (selectedGroupIndex: number, mediaType: MediaDraftType) => {
            if (mediaType === 'interactive') {
                setInteractiveAddOpenByGroup((prev) => ({ ...prev, [selectedGroupIndex]: true }));
                setInteractiveAddDatasetIdByGroup((prev) => ({ ...prev, [selectedGroupIndex]: '' }));
                return;
            }
            updateGroup(selectedGroupIndex, buildMediaItemPatch(groupRef.current, mediaType));
        },
        [updateGroup]
    );

    const onInteractiveDatasetChosen = useCallback((selectedGroupIndex: number, datasetId: string) => {
        setInteractiveAddDatasetIdByGroup((prev) => ({ ...prev, [selectedGroupIndex]: datasetId }));
    }, []);

    const addInteractiveViewerFromDataset = useCallback(
        (selectedGroupIndex: number, selectedViewer: string) => {
            const selectedDatasetId = interactiveAddDatasetIdByGroup[selectedGroupIndex];
            if (!selectedDatasetId || !selectedViewer) return;

            const dataset = interactiveDatasetByIdRef.current.get(selectedDatasetId);
            if (!dataset) return;

            const currentGroup = groupRef.current;
            const storage = resolveInteractiveStorage(dataset, currentGroup, publicationProjectId);

            updateGroup(selectedGroupIndex, {
                interactiveVisualizations: [
                    ...(currentGroup.interactiveVisualizations || []),
                    buildInteractiveVisualization(
                        dataset,
                        selectedViewer,
                        interactiveDatasetDatatypeName(dataset),
                        storage
                    ),
                ],
            });

            setInteractiveAddOpenByGroup((prev) => ({ ...prev, [selectedGroupIndex]: false }));
            setInteractiveAddDatasetIdByGroup((prev) => ({ ...prev, [selectedGroupIndex]: '' }));
        },
        [interactiveAddDatasetIdByGroup, publicationProjectId, updateGroup]
    );

    return {
        group,
        isBrainlifeAdmin,
        subjects,
        activeSubjectIndex,
        activeSubject,
        updateSubject,
        addSubject,
        removeSubject,
        setActiveSubjectTabByGroup,
        affiliationMenuAnchor,
        setAffiliationMenuAnchor,
        affiliationMenuKey,
        setAffiliationMenuKey,
        cohortChoices,
        cohortSummaryQuery,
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
    };
}

export default usePublicationSettingsGroupForm;
