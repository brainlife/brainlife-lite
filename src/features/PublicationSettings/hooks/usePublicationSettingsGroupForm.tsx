import axiosInstance from '@/app/axios.config';
import { useAuth } from '@/app/AuthContext';
import { IDataType, IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import {
    IPublicationDetail,
    IPublicationGroup,
    IPublicationGroupInteractiveVisualization,
    IPublicationGroupResource,
    IPublicationGroupSubject,
    IPublicationGroupVideo,
    IPublicationGroupViewerLink,
    IPublicationGroupVisualization,
} from '@/domains/publication/Publication.model';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import {
    emptyGroup,
    interactiveDatasetDatatypeId,
    interactiveDatasetDatatypeName,
    interactiveDatasetLabel,
    type InteractiveDataset,
    type MediaDraftType,
} from '@/features/PublicationSettings/components/PublicationSettingsGroups.helpers';

interface CohortSummary {
    counts: Record<string, number>;
    total: number;
}

const COHORT_ORDER = ['HCP', 'CamCAN', 'PING'];

function canPublishInteractiveDataset(dataset: InteractiveDataset) {
    return (
        !!dataset.storage_config?.bucket ||
        dataset.storage === 's3fs' ||
        dataset.storage === 's3fs-embargo' ||
        dataset.storage === 'copy' ||
        !!dataset.viz_preview?.prefix
    );
}

function viewerOptionsForDatatype(
    datatype?: IDataType,
    uiRegistry: IDatatypeVisualizerOption[] = []
): IDatatypeVisualizerOption[] {
    if (!datatype) return [];
    const mapped = (datatype.uis || [])
        .filter((ui): ui is IDatatypeVisualizerOption => typeof ui !== 'string')
        .filter((ui) => !ui.docker && !!ui.ui);
    const hasNiiVue = mapped.some((ui) => ui.ui === 'niivue');
    if ((datatype.name === 'neuro/tcks' || datatype.name === 'neuro/track/tck') && !hasNiiVue) {
        mapped.push(
            uiRegistry.find((ui) => ui.ui === 'niivue') || {
                _id: 'synthetic-niivue',
                ui: 'niivue',
                name: 'NiiVue',
                desc: 'Web-based neuroimaging viewer',
            }
        );
    }
    return mapped;
}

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

    const cohortSummaryQuery = useQuery({
        queryKey: ['pub2-cohort-summary', publicationProjectId],
        queryFn: async () => {
            const response = await axiosInstance.get<CohortSummary>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/cohort-summary`,
                { params: { project: publicationProjectId } }
            );
            return response.data;
        },
        enabled: !!publicationProjectId,
        staleTime: 5 * 60 * 1000,
        retry: false,
    });

    const cohortCounts = cohortSummaryQuery.data?.counts;
    const savedCohortsKey = JSON.stringify(
        (publication.groups || []).flatMap((publicationGroup) => publicationGroup.allowedCohorts || [])
    );
    const cohortChoices = useMemo(() => {
        const counts = cohortCounts || {};
        const savedCohorts = JSON.parse(savedCohortsKey) as string[];
        return Array.from(new Set([...Object.keys(counts), ...savedCohorts]))
            .map((cohort): [string, number | null] => [cohort, counts[cohort] ?? null])
            .sort(([left], [right]) => {
                const leftIndex = COHORT_ORDER.indexOf(left);
                const rightIndex = COHORT_ORDER.indexOf(right);
                if (leftIndex === -1 && rightIndex === -1) return left.localeCompare(right);
                if (leftIndex === -1) return 1;
                if (rightIndex === -1) return -1;
                return leftIndex - rightIndex;
            });
    }, [cohortCounts, savedCohortsKey]);

    const savedInteractiveDatasetIds = useMemo(
        () =>
            Array.from(
                new Set(
                    (publication.groups || [])
                        .flatMap((publicationGroup) => publicationGroup.interactiveVisualizations || [])
                        .map((visualization) => visualization.dataset_id)
                        .filter((datasetId): datasetId is string => !!datasetId)
                )
            ),
        [publication.groups]
    );

    const shouldLoadInteractiveDatasets = Object.values(interactiveAddOpenByGroup).some(Boolean);

    const interactiveDatasetsQuery = useQuery({
        queryKey: ['pub2-interactive-datasets', publicationProjectId, 'available'],
        queryFn: async () => {
            const response = await axiosInstance.get<{ datasets?: InteractiveDataset[] }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`,
                {
                    params: {
                        find: JSON.stringify({
                            project: publicationProjectId,
                            status: 'stored',
                            removed: false,
                        }),
                        select: 'project meta datatype datatype_tags storage storage_config viz_preview size tags',
                        populate: 'datatype',
                        sort: 'meta.subject meta.session',
                        limit: 500,
                    },
                }
            );
            return response.data.datasets || [];
        },
        enabled: !!publicationProjectId && shouldLoadInteractiveDatasets,
        staleTime: 5 * 60 * 1000,
    });

    const savedInteractiveDatasetsQuery = useQuery({
        queryKey: ['pub2-interactive-datasets', publicationProjectId, 'saved', savedInteractiveDatasetIds],
        queryFn: async () => {
            const response = await axiosInstance.get<{ datasets?: InteractiveDataset[] }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`,
                {
                    params: {
                        find: JSON.stringify({ _id: { $in: savedInteractiveDatasetIds } }),
                        select: 'project meta datatype datatype_tags storage storage_config viz_preview size tags',
                        populate: 'datatype',
                        limit: savedInteractiveDatasetIds.length,
                    },
                }
            );
            return response.data.datasets || [];
        },
        enabled: savedInteractiveDatasetIds.length > 0,
        staleTime: 5 * 60 * 1000,
    });

    const availableInteractiveDatasets = useMemo(
        () =>
            (interactiveDatasetsQuery.data || []).filter(
                (dataset) => !!dataset._id && !!dataset.datatype && canPublishInteractiveDataset(dataset)
            ),
        [interactiveDatasetsQuery.data]
    );

    const interactiveDatasets = useMemo(() => {
        const byId = new Map<string, InteractiveDataset>();
        [...(savedInteractiveDatasetsQuery.data || []), ...availableInteractiveDatasets].forEach((dataset) => {
            if (dataset._id) byId.set(dataset._id, dataset);
        });
        return Array.from(byId.values());
    }, [availableInteractiveDatasets, savedInteractiveDatasetsQuery.data]);

    const interactiveDatasetById = useMemo(() => {
        const byId = new Map<string, InteractiveDataset>();
        interactiveDatasets.forEach((dataset) => {
            if (dataset._id) byId.set(dataset._id, dataset);
        });
        return byId;
    }, [interactiveDatasets]);

    const interactiveDatasetsByDatatype = useMemo(() => {
        const byDatatype: Record<string, InteractiveDataset[]> = {};
        availableInteractiveDatasets.forEach((dataset) => {
            const datatypeName = interactiveDatasetDatatypeName(dataset) || 'Unknown datatype';
            if (!byDatatype[datatypeName]) byDatatype[datatypeName] = [];
            byDatatype[datatypeName].push(dataset);
        });
        Object.values(byDatatype).forEach((datasets) => {
            datasets.sort((left, right) => interactiveDatasetLabel(left).localeCompare(interactiveDatasetLabel(right)));
        });
        return byDatatype;
    }, [availableInteractiveDatasets]);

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
        queries: selectedInteractiveDatatypeIds.map((datatypeId) => ({
            queryKey: ['pub2-interactive-datatype', datatypeId],
            queryFn: async () => {
                const response = await axiosInstance.get<{ datatypes?: IDataType[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}datatype`,
                    {
                        params: {
                            find: JSON.stringify({ _id: datatypeId }),
                            populate: 'uis',
                            limit: 1,
                        },
                    }
                );
                return response.data.datatypes?.[0] || null;
            },
            staleTime: 10 * 60 * 1000,
        })),
    });

    const interactiveDatatypeById = useMemo(() => {
        const byId = new Map<string, IDataType>();
        interactiveDatatypeQueries.forEach((query, index) => {
            if (query.data) byId.set(selectedInteractiveDatatypeIds[index], query.data);
        });
        return byId;
    }, [interactiveDatatypeQueries, selectedInteractiveDatatypeIds]);

    const needsNiivueRegistry = Array.from(interactiveDatatypeById.values()).some(
        (datatype) =>
            (datatype.name === 'neuro/tcks' || datatype.name === 'neuro/track/tck') &&
            !(datatype.uis || []).some((ui) => typeof ui !== 'string' && ui.ui === 'niivue')
    );

    const interactiveUiRegistryQuery = useQuery({
        queryKey: ['pub2-interactive-ui-registry'],
        queryFn: async () => {
            const response = await axiosInstance.get<{ uis?: IDatatypeVisualizerOption[] }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}datatype/ui`
            );
            return response.data.uis || [];
        },
        enabled: needsNiivueRegistry,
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
            const currentGroup = groupRef.current;
            switch (mediaType) {
                case 'interactive': {
                    setInteractiveAddOpenByGroup((prev) => ({ ...prev, [selectedGroupIndex]: true }));
                    setInteractiveAddDatasetIdByGroup((prev) => ({ ...prev, [selectedGroupIndex]: '' }));
                    return;
                }
                case 'viewer-link': {
                    updateGroup(selectedGroupIndex, {
                        viewerLinks: [
                            ...(currentGroup.viewerLinks || []),
                            { title: '', url: '' } as IPublicationGroupViewerLink,
                        ],
                    });
                    return;
                }
                case 'image': {
                    updateGroup(selectedGroupIndex, {
                        visualizations: [
                            ...(currentGroup.visualizations || []),
                            { url: '', caption: '' } as IPublicationGroupVisualization,
                        ],
                    });
                    return;
                }
                case 'video': {
                    updateGroup(selectedGroupIndex, {
                        videoPlaylist: [
                            ...(currentGroup.videoPlaylist || []),
                            { title: '', url: '' } as IPublicationGroupVideo,
                        ],
                    });
                    return;
                }
                case 'asset': {
                    updateGroup(selectedGroupIndex, {
                        resources: [
                            ...(currentGroup.resources || []),
                            { label: '', url: '' } as IPublicationGroupResource,
                        ],
                    });
                }
            }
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
            let storageBucket = '';
            let storagePrefix = '';
            if (dataset.viz_preview?.bucket && dataset.viz_preview.prefix) {
                storageBucket = dataset.viz_preview.bucket;
                storagePrefix = dataset.viz_preview.prefix;
            } else if (dataset.storage_config?.bucket) {
                storageBucket = dataset.storage_config.bucket;
                storagePrefix = dataset.storage_config.prefix || '';
            } else if (dataset.storage === 's3fs' || dataset.storage === 's3fs-embargo') {
                const datasetProjectId =
                    typeof dataset.project === 'string'
                        ? dataset.project
                        : dataset.project?._id || publicationProjectId;
                storageBucket = dataset.storage_config?.bucket || 'brainlife';
                storagePrefix =
                    dataset.storage_config?.prefix ||
                    `archive/${datasetProjectId || publicationProjectId}/${dataset._id}/`;
            } else {
                const groupPrefix = (currentGroup.s3prefix || '').replace(/\/+$/, '');
                storageBucket = currentGroup.s3bucket || 'apex-connects';
                storagePrefix = `${groupPrefix}/${dataset._id}`;
            }

            updateGroup(selectedGroupIndex, {
                interactiveVisualizations: [
                    ...(currentGroup.interactiveVisualizations || []),
                    {
                        viewer: selectedViewer,
                        datatype: interactiveDatasetDatatypeName(dataset),
                        dataset_id: dataset._id,
                        s3bucket: storageBucket,
                        s3prefix: storagePrefix,
                        files: {},
                        caption: '',
                        thumbnail: '',
                        autoload: true,
                    } as IPublicationGroupInteractiveVisualization,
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
