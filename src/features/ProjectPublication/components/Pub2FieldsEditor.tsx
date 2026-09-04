import { AddIcon, DeleteIcon } from '@chakra-ui/icons';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import {
    Alert,
    AlertIcon,
    Box,
    Button,
    Checkbox,
    FormControl,
    FormErrorMessage,
    FormLabel,
    Grid,
    GridItem,
    HStack,
    IconButton,
    Input,
    Menu,
    MenuButton,
    MenuItemOption,
    MenuList,
    MenuOptionGroup,
    Select,
    Text,
    Textarea,
    VStack,
} from '@chakra-ui/react';
import {
    IPublication,
    IPublicationGroup,
    IPublicationGroupAuthor,
    IPublicationGroupInteractiveVisualization,
    IPublicationGroupResource,
    IPublicationGroupSubject,
    IPublicationGroupVideo,
    IPublicationGroupViewerLink,
    IPublicationGroupVisualization,
} from '@models/Publication.model';
import axiosInstance from '@/axios.config';
import { IDataType, IDatatypeVisualizerOption } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ChevronDown, ChevronUp, Database, FileText, Images, Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { resolveBannerImageUrl } from '@/utils/bannerImage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import PublicS3PathBrowser from './PublicS3PathBrowser';
import './Pub2FieldsEditor.css';

interface Pub2FieldsEditorProps {
    publication: IPublication;
    onPublicationChange: (publication: IPublication) => void;
    slugError?: string | null;
    onClearSlugError?: () => void;
    /**
     * Render only a portion of the editor. Used by the page-level redesign
     * to split the legacy single editor into multiple sections.
     * - 'hero'    -> only Custom URL + Banner + Hero Overlay
     * - 'groups'  -> only Groups (data, authors, etc.)
     * - undefined -> render everything (legacy behaviour)
     */
    section?: 'hero' | 'groups';
    selectedGroupIndex?: number;
    onSelectedGroupIndexChange?: (groupIndex: number) => void;
    selectedGroupPanel?: GroupEditorPanel;
    onSelectedGroupPanelChange?: (panel: GroupEditorPanel) => void;
    externalGroupNavigation?: boolean;
}

interface CohortSummary {
    counts: Record<string, number>;
    total: number;
}

const COHORT_ORDER = ['HCP', 'CamCAN', 'PING'];

const HERO_GRADIENTS = [
    { key: 'ocean', label: 'Ocean' },
    { key: 'crimson', label: 'Crimson' },
    { key: 'twilight', label: 'Twilight' },
    { key: 'forest', label: 'Forest' },
    { key: 'slate', label: 'Slate' },
];

type MediaDraftType = 'interactive' | 'viewer-link' | 'image' | 'video' | 'asset';
export type GroupEditorPanel = 'manage' | 'overview' | 'people' | 'data' | 'media';

const GROUP_EDITOR_PANELS: Array<{
    value: GroupEditorPanel;
    label: string;
    icon: typeof FileText;
}> = [
    { value: 'overview', label: 'Overview', icon: FileText },
    { value: 'people', label: 'People', icon: Users },
    { value: 'data', label: 'Data', icon: Database },
    { value: 'media', label: 'Media', icon: Images },
];

type InteractiveDataset = Omit<IDataset, 'datatype'> & {
    datatype?: IDataType | string;
    viz_preview?: { bucket?: string; prefix?: string };
};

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

function formatBytes(bytes?: number) {
    if (!bytes || bytes <= 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let value = bytes;
    let unit = 0;
    while (value >= 1024 && unit < units.length - 1) {
        value /= 1024;
        unit += 1;
    }
    const display = value >= 10 || unit === 0 ? Math.round(value).toString() : value.toFixed(1);
    return `${display} ${units[unit]}`;
}

function interactiveDatasetLabel(dataset: InteractiveDataset) {
    const subject = typeof dataset.meta?.subject === 'string' ? dataset.meta.subject : 'unknown-subject';
    const session = typeof dataset.meta?.session === 'string' ? ` / ${dataset.meta.session}` : '';
    const datatypeTags = dataset.datatype_tags?.length ? dataset.datatype_tags.join(', ') : 'no datatype tags';
    const storage = dataset.storage ? ` · ${dataset.storage}` : '';
    return `${subject}${session} · ${datatypeTags}${storage} · ${formatBytes(dataset.size)} · ${dataset._id || ''}`;
}

function interactiveDatasetDatatypeId(dataset?: InteractiveDataset) {
    if (!dataset?.datatype) return '';
    return typeof dataset.datatype === 'string' ? dataset.datatype : dataset.datatype._id || '';
}

function interactiveDatasetDatatypeName(dataset?: InteractiveDataset) {
    if (!dataset?.datatype) return '';
    return typeof dataset.datatype === 'string'
        ? dataset.datatype
        : dataset.datatype.name || dataset.datatype._id || '';
}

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

function emptyGroup(): IPublicationGroup {
    return {
        name: '',
        desc: '',
        readme: '',
        affiliations: [],
        authors: [],
        resources: [],
        subjects: [],
        s3bucket: 'apex-connects',
        s3prefix: '',
        selectedPaths: [],
        groupBySubject: false,
        cohortRestrict: false,
        allowedCohorts: [],
        usageNotes: '',
        visualizations: [],
        viewerLinks: [],
        videoPlaylist: [],
        interactiveVisualizations: [],
        apps: [],
        removed: false,
    };
}

function normalizePathEntries(entries: unknown[]): string[] {
    return entries
        .map((entry) => {
            if (typeof entry === 'string') return entry;
            if (!entry || typeof entry !== 'object') return '';

            const candidate = entry as { path?: unknown; key?: unknown; fullPath?: unknown; url?: unknown };
            if (typeof candidate.path === 'string') return candidate.path;
            if (typeof candidate.key === 'string') return candidate.key;
            if (typeof candidate.fullPath === 'string') return candidate.fullPath;
            if (typeof candidate.url === 'string') return candidate.url;
            return '';
        })
        .map((path) => path.trim())
        .filter(Boolean);
}

function normalizePublication(publication: IPublication): IPublication {
    const groups = (publication.groups || []).map((group) => {
        const subjects = (group.subjects || []).map((subject) => ({
            ...subject,
            paths: normalizePathEntries((subject.paths || []) as unknown[]),
        }));
        const selectedPaths = normalizePathEntries((group.selectedPaths || []) as unknown[]);

        return {
            ...emptyGroup(),
            ...group,
            affiliations: group.affiliations || [],
            authors: (group.authors || []).map((author) =>
                typeof author === 'string'
                    ? { name: author, aff: [] }
                    : { name: author.name || '', aff: author.aff || [] }
            ),
            resources: group.resources || [],
            subjects,
            selectedPaths,
            allowedCohorts: group.allowedCohorts || [],
            usageNotes: group.usageNotes || '',
            viewerLinks: group.viewerLinks || [],
            videoPlaylist: group.videoPlaylist || [],
            visualizations: group.visualizations || [],
            interactiveVisualizations: group.interactiveVisualizations || [],
        };
    });

    return {
        ...publication,
        slug: publication.slug || '',
        bannerImage: publication.bannerImage || '',
        heroGradient: publication.heroGradient || 'ocean',
        groups,
    };
}

function slugState(slug: string, slugError?: string | null) {
    if (slugError) return false;
    if (!slug) return true;
    return /^[a-zA-Z0-9_-]+$/.test(slug);
}

function updateAt<T>(arr: T[], index: number, value: T) {
    const next = [...arr];
    next[index] = value;
    return next;
}

function moveItem<T>(items: T[], fromIndex: number, delta: number) {
    const nextIndex = fromIndex + delta;
    if (nextIndex < 0 || nextIndex >= items.length) return items;
    const next = [...items];
    const [item] = next.splice(fromIndex, 1);
    next.splice(nextIndex, 0, item);
    return next;
}

function parseLines(text: string) {
    return text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
}

function Pub2FieldsEditor({
    publication,
    onPublicationChange,
    slugError,
    onClearSlugError,
    section,
    selectedGroupIndex: controlledSelectedGroupIndex,
    onSelectedGroupIndexChange,
    selectedGroupPanel: controlledSelectedGroupPanel,
    onSelectedGroupPanelChange,
    externalGroupNavigation = false,
}: Pub2FieldsEditorProps) {
    const pub = normalizePublication(publication);
    const { auth } = useAuth();
    const isBrainlifeAdmin = auth.payload.scopes?.warehouse?.includes('admin') ?? false;
    const [mediaDraftTypeByGroup, setMediaDraftTypeByGroup] = useState<Record<number, MediaDraftType>>({});
    const [interactiveAddOpenByGroup, setInteractiveAddOpenByGroup] = useState<Record<number, boolean>>({});
    const [interactiveAddDatasetIdByGroup, setInteractiveAddDatasetIdByGroup] = useState<Record<number, string>>({});
    const [activeSubjectTabByGroup, setActiveSubjectTabByGroup] = useState<Record<number, number>>({});
    const [internalSelectedGroupIndex, setInternalSelectedGroupIndex] = useState(0);
    const [internalSelectedGroupPanel, setInternalSelectedGroupPanel] = useState<GroupEditorPanel>('overview');
    const [groupIndexPendingDeletion, setGroupIndexPendingDeletion] = useState<number | null>(null);

    const groupCount = pub.groups?.length || 0;
    const groupIndices = useMemo(() => Array.from({ length: groupCount }, (_, index) => index), [groupCount]);
    const selectedGroupIndex = controlledSelectedGroupIndex ?? internalSelectedGroupIndex;
    const selectedGroupPanel = controlledSelectedGroupPanel ?? internalSelectedGroupPanel;
    const visibleGroupIndices =
        selectedGroupPanel !== 'manage' && groupCount > 0 ? [Math.min(selectedGroupIndex, groupCount - 1)] : [];

    const setSelectedGroupIndex = useCallback(
        (groupIndex: number) => {
            setInternalSelectedGroupIndex(groupIndex);
            onSelectedGroupIndexChange?.(groupIndex);
        },
        [onSelectedGroupIndexChange]
    );

    const setSelectedGroupPanel = useCallback(
        (panel: GroupEditorPanel) => {
            setInternalSelectedGroupPanel(panel);
            onSelectedGroupPanelChange?.(panel);
        },
        [onSelectedGroupPanelChange]
    );

    const groupPendingDeletion =
        groupIndexPendingDeletion === null ? undefined : pub.groups?.[groupIndexPendingDeletion];

    const handleDeleteGroup = (confirmed: boolean) => {
        const groupIndex = groupIndexPendingDeletion;
        setGroupIndexPendingDeletion(null);
        if (!confirmed || groupIndex === null) return;
        const groups = [...(pub.groups || [])];
        groups.splice(groupIndex, 1);
        updatePublication({ groups });
    };

    useEffect(() => {
        if (groupCount === 0) {
            if (selectedGroupIndex !== 0) setSelectedGroupIndex(0);
            return;
        }
        if (selectedGroupIndex >= groupCount) setSelectedGroupIndex(groupCount - 1);
    }, [groupCount, selectedGroupIndex, setSelectedGroupIndex]);

    const publicationProjectId = useMemo(() => {
        if (!pub.project) return undefined;
        if (typeof pub.project === 'string') return pub.project;
        return pub.project._id;
    }, [pub.project]);

    const cohortSummaryQuery = useQuery({
        queryKey: ['pub2-cohort-summary', publicationProjectId],
        queryFn: async () => {
            const response = await axiosInstance.get<CohortSummary>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/cohort-summary`,
                { params: { project: publicationProjectId } }
            );
            return response.data;
        },
        enabled: !!publicationProjectId && section !== 'hero',
        staleTime: 5 * 60 * 1000,
        retry: false,
    });

    const cohortChoices = useMemo(() => {
        const counts = cohortSummaryQuery.data?.counts || {};
        const savedCohorts = (pub.groups || []).flatMap((group) => group.allowedCohorts || []);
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
    }, [cohortSummaryQuery.data, pub.groups]);

    const savedInteractiveDatasetIds = useMemo(
        () =>
            Array.from(
                new Set(
                    (publication.groups || [])
                        .flatMap((group) => group.interactiveVisualizations || [])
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
                    groupIndices
                        .map((groupIndex) =>
                            interactiveDatasetDatatypeId(
                                interactiveDatasetById.get(interactiveAddDatasetIdByGroup[groupIndex] || '')
                            )
                        )
                        .filter(Boolean)
                )
            ),
        [groupIndices, interactiveAddDatasetIdByGroup, interactiveDatasetById]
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

    const interactiveViewerOptionsForGroup = (groupIndex: number) => {
        const dataset = interactiveDatasetById.get(interactiveAddDatasetIdByGroup[groupIndex] || '');
        const datatype = interactiveDatatypeById.get(interactiveDatasetDatatypeId(dataset));
        return viewerOptionsForDatatype(datatype, interactiveUiRegistryQuery.data || []);
    };

    const updatePublication = (patch: Partial<IPublication>) => {
        onPublicationChange({ ...pub, ...patch });
    };

    const updateGroup = (index: number, patch: Partial<IPublicationGroup>) => {
        const groups = [...(pub.groups || [])];
        groups[index] = { ...groups[index], ...patch };
        updatePublication({ groups });
    };

    const addSubject = (groupIndex: number) => {
        const group = pub.groups?.[groupIndex] || emptyGroup();
        const subjects = [...(group.subjects || []), { label: '', paths: [] }];
        updateGroup(groupIndex, { subjects });
        setActiveSubjectTabByGroup((current) => ({ ...current, [groupIndex]: subjects.length - 1 }));
    };

    const updateSubject = (groupIndex: number, subjectIndex: number, patch: Partial<IPublicationGroupSubject>) => {
        const group = pub.groups?.[groupIndex] || emptyGroup();
        const subjects = [...(group.subjects || [])];
        subjects[subjectIndex] = { ...subjects[subjectIndex], ...patch };
        updateGroup(groupIndex, { subjects });
    };

    const removeSubject = (groupIndex: number, subjectIndex: number) => {
        const group = pub.groups?.[groupIndex] || emptyGroup();
        const subjects = [...(group.subjects || [])];
        subjects.splice(subjectIndex, 1);
        updateGroup(groupIndex, { subjects });
        setActiveSubjectTabByGroup((current) => ({
            ...current,
            [groupIndex]: Math.max(0, Math.min(subjectIndex, subjects.length - 1)),
        }));
    };

    const addMediaItem = (groupIndex: number, mediaType: MediaDraftType) => {
        const group = pub.groups?.[groupIndex] || emptyGroup();
        switch (mediaType) {
            case 'interactive': {
                setInteractiveAddOpenByGroup((prev) => ({ ...prev, [groupIndex]: true }));
                setInteractiveAddDatasetIdByGroup((prev) => ({ ...prev, [groupIndex]: '' }));
                return;
            }
            case 'viewer-link': {
                updateGroup(groupIndex, {
                    viewerLinks: [...(group.viewerLinks || []), { title: '', url: '' } as IPublicationGroupViewerLink],
                });
                return;
            }
            case 'image': {
                updateGroup(groupIndex, {
                    visualizations: [
                        ...(group.visualizations || []),
                        { url: '', caption: '' } as IPublicationGroupVisualization,
                    ],
                });
                return;
            }
            case 'video': {
                updateGroup(groupIndex, {
                    videoPlaylist: [...(group.videoPlaylist || []), { title: '', url: '' } as IPublicationGroupVideo],
                });
                return;
            }
            case 'asset': {
                updateGroup(groupIndex, {
                    resources: [...(group.resources || []), { label: '', url: '' } as IPublicationGroupResource],
                });
            }
        }
    };

    const onInteractiveDatasetChosen = (groupIndex: number, datasetId: string) => {
        setInteractiveAddDatasetIdByGroup((prev) => ({ ...prev, [groupIndex]: datasetId }));
    };

    const addInteractiveViewerFromDataset = (groupIndex: number, selectedViewer: string) => {
        const selectedDatasetId = interactiveAddDatasetIdByGroup[groupIndex];
        if (!selectedDatasetId || !selectedViewer) return;

        const dataset = interactiveDatasetById.get(selectedDatasetId);
        if (!dataset) return;

        const group = pub.groups?.[groupIndex] || emptyGroup();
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
                typeof dataset.project === 'string' ? dataset.project : dataset.project?._id || publicationProjectId;
            storageBucket = dataset.storage_config?.bucket || 'brainlife';
            storagePrefix =
                dataset.storage_config?.prefix || `archive/${datasetProjectId || publicationProjectId}/${dataset._id}/`;
        } else {
            const groupPrefix = (group.s3prefix || '').replace(/\/+$/, '');
            storageBucket = group.s3bucket || 'apex-connects';
            storagePrefix = `${groupPrefix}/${dataset._id}`;
        }

        updateGroup(groupIndex, {
            interactiveVisualizations: [
                ...(group.interactiveVisualizations || []),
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

        setInteractiveAddOpenByGroup((prev) => ({ ...prev, [groupIndex]: false }));
        setInteractiveAddDatasetIdByGroup((prev) => ({ ...prev, [groupIndex]: '' }));
    };

    const showHero = section === undefined || section === 'hero';
    const showGroups = section === undefined || section === 'groups';

    return (
        <VStack align="stretch" spacing={6} className="pub2-editor">
            {showHero && (
                <Box className="pub2-editor-section pub2-editor-section--hero">
                    <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap={4}>
                        <GridItem colSpan={{ base: 2, md: 1 }}>
                            <FormControl isInvalid={!slugState(pub.slug || '', slugError)}>
                                <FormLabel>Custom URL</FormLabel>
                                <Input
                                    value={pub.slug || ''}
                                    placeholder="brainlife-neuroscience"
                                    onChange={(e) => {
                                        onClearSlugError?.();
                                        updatePublication({ slug: e.target.value });
                                    }}
                                />
                                {!slugError && !slugState(pub.slug || '', slugError) && (
                                    <FormErrorMessage>
                                        Only letters, numbers, hyphens (-), and underscores (_) are allowed.
                                    </FormErrorMessage>
                                )}
                                {!!slugError && <FormErrorMessage>{slugError}</FormErrorMessage>}
                            </FormControl>
                        </GridItem>

                        <GridItem colSpan={{ base: 2, md: 1 }}>
                            <FormControl>
                                <FormLabel>Hero Overlay</FormLabel>
                                <div className="gradient-swatch-grid">
                                    {HERO_GRADIENTS.map((gradient) => {
                                        const selected = (pub.heroGradient || 'ocean') === gradient.key;
                                        return (
                                            <button
                                                key={gradient.key}
                                                type="button"
                                                className={`gradient-swatch gradient-swatch-${gradient.key}${selected ? ' is-active' : ''}`}
                                                aria-pressed={selected}
                                                onClick={() => updatePublication({ heroGradient: gradient.key })}
                                            >
                                                {gradient.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </FormControl>
                        </GridItem>
                    </Grid>

                    <FormControl mt={4}>
                        <FormLabel>Banner Image URL</FormLabel>
                        <Input
                            value={pub.bannerImage || ''}
                            onChange={(e) => updatePublication({ bannerImage: e.target.value })}
                            placeholder="https://example.com/hero.jpg"
                        />
                        {!!pub.bannerImage && (
                            <div className="banner-preview">
                                <img
                                    src={resolveBannerImageUrl(pub.bannerImage)}
                                    alt=""
                                    referrerPolicy="no-referrer"
                                    loading="lazy"
                                    decoding="async"
                                />
                            </div>
                        )}
                    </FormControl>
                </Box>
            )}

            {showGroups && (
                <Box className="pub2-editor-section pub2-editor-section--groups">
                    <div className="pub2-group-workspace">
                        {!externalGroupNavigation && (
                            <div className="pub2-group-selector">
                                <aside className="pub2-group-list" aria-label="Publication groups">
                                    {groupIndices.map((groupIndex) => {
                                        const group = pub.groups?.[groupIndex] || emptyGroup();
                                        const mediaCount =
                                            (group.visualizations?.length || 0) +
                                            (group.interactiveVisualizations?.length || 0) +
                                            (group.viewerLinks?.length || 0) +
                                            (group.videoPlaylist?.length || 0) +
                                            (group.resources?.length || 0);
                                        const pathCount =
                                            group.subjects?.reduce(
                                                (total, subject) => total + (subject.paths?.length || 0),
                                                0
                                            ) ||
                                            group.selectedPaths?.length ||
                                            0;
                                        return (
                                            <button
                                                key={group._id || groupIndex}
                                                type="button"
                                                className={`pub2-group-list-item${groupIndex === selectedGroupIndex ? ' is-active' : ''}`}
                                                aria-pressed={groupIndex === selectedGroupIndex}
                                                onClick={() => setSelectedGroupIndex(groupIndex)}
                                            >
                                                <span className="pub2-group-list-index">{groupIndex + 1}</span>
                                                <span className="pub2-group-list-content">
                                                    <strong>{group.name || 'Untitled group'}</strong>
                                                    <small>
                                                        {pathCount} selected · {mediaCount} media
                                                    </small>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </aside>
                                <button
                                    type="button"
                                    className="pub2-group-add-button"
                                    aria-label="Add Group"
                                    title="Add Group"
                                    onClick={() => {
                                        setSelectedGroupPanel('overview');
                                        setSelectedGroupIndex(groupCount);
                                        updatePublication({ groups: [...(pub.groups || []), emptyGroup()] });
                                    }}
                                >
                                    <AddIcon boxSize={3.5} aria-hidden="true" />
                                    <span className="pub2-group-add-label">Add group</span>
                                </button>
                            </div>
                        )}

                        {selectedGroupPanel === 'manage' && (
                            <section className="pub2-group-manager" aria-labelledby="pub2-group-manager-title">
                                <div className="pub2-group-manager-header">
                                    <div>
                                        <h3 id="pub2-group-manager-title">Manage groups</h3>
                                        <p>Order here controls the tabs on the public page.</p>
                                    </div>
                                    <button
                                        type="button"
                                        className="pub2-group-add-button"
                                        aria-label="Add Group"
                                        onClick={() =>
                                            updatePublication({ groups: [...(pub.groups || []), emptyGroup()] })
                                        }
                                    >
                                        <AddIcon boxSize={3.5} aria-hidden="true" />
                                        <span className="pub2-group-add-label">Add group</span>
                                    </button>
                                </div>

                                {groupCount > 0 ? (
                                    <div className="pub2-group-manager-list">
                                        {groupIndices.map((groupIndex) => {
                                            const group = pub.groups?.[groupIndex] || emptyGroup();
                                            const subjectCount = group.subjects?.length || 0;
                                            const mediaCount =
                                                (group.visualizations?.length || 0) +
                                                (group.interactiveVisualizations?.length || 0) +
                                                (group.viewerLinks?.length || 0) +
                                                (group.videoPlaylist?.length || 0) +
                                                (group.resources?.length || 0);
                                            return (
                                                <div className="pub2-group-manager-row" key={group._id || groupIndex}>
                                                    <span className="pub2-group-manager-order">{groupIndex + 1}</span>
                                                    <div className="pub2-group-manager-name">
                                                        <strong>{group.name || 'Untitled group'}</strong>
                                                        <small>
                                                            {subjectCount} {subjectCount === 1 ? 'subject' : 'subjects'}
                                                            {' · '}
                                                            {mediaCount}{' '}
                                                            {mediaCount === 1 ? 'media item' : 'media items'}
                                                        </small>
                                                    </div>
                                                    <div className="pub2-group-manager-actions">
                                                        <button
                                                            type="button"
                                                            className="pub2-icon-btn"
                                                            onClick={() =>
                                                                updatePublication({
                                                                    groups: moveItem(pub.groups || [], groupIndex, -1),
                                                                })
                                                            }
                                                            disabled={groupIndex === 0}
                                                            aria-label={`Move ${group.name || `group ${groupIndex + 1}`} up`}
                                                        >
                                                            <ChevronUp size={14} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="pub2-icon-btn"
                                                            onClick={() =>
                                                                updatePublication({
                                                                    groups: moveItem(pub.groups || [], groupIndex, 1),
                                                                })
                                                            }
                                                            disabled={groupIndex === groupCount - 1}
                                                            aria-label={`Move ${group.name || `group ${groupIndex + 1}`} down`}
                                                        >
                                                            <ChevronDown size={14} />
                                                        </button>
                                                        <IconButton
                                                            aria-label={`Delete ${group.name || `group ${groupIndex + 1}`}`}
                                                            size="sm"
                                                            icon={<DeleteIcon />}
                                                            colorScheme="red"
                                                            onClick={() => setGroupIndexPendingDeletion(groupIndex)}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="pub2-group-manager-empty">
                                        No groups yet. Add one to get started.
                                    </div>
                                )}
                            </section>
                        )}

                        {selectedGroupPanel !== 'manage' && groupCount === 0 && (
                            <Alert status="info" borderRadius="md">
                                <AlertIcon />
                                Add groups to match the pub2 tabbed layout.
                            </Alert>
                        )}

                        {groupCount > 0 && (
                            <div className="pub2-group-detail">
                                {visibleGroupIndices.map((groupIndex) => {
                                    const group = pub.groups?.[groupIndex] || emptyGroup();
                                    const subjects = group.subjects || [];
                                    const activeSubjectIndex = Math.min(
                                        activeSubjectTabByGroup[groupIndex] || 0,
                                        Math.max(0, subjects.length - 1)
                                    );
                                    const activeSubject = subjects[activeSubjectIndex];

                                    return (
                                        <Box
                                            key={groupIndex}
                                            borderWidth="1px"
                                            borderRadius="md"
                                            p={4}
                                            mb={4}
                                            className="pub2-group-card"
                                        >
                                            <div className="pub2-group-header">
                                                <h2 className="pub2-group-title">{group.name || 'Untitled group'}</h2>
                                            </div>

                                            {!externalGroupNavigation && (
                                                <div
                                                    className="pub2-group-panel-tabs"
                                                    role="tablist"
                                                    aria-label="Group editor sections"
                                                >
                                                    {GROUP_EDITOR_PANELS.map((panel) => {
                                                        const Icon = panel.icon;
                                                        return (
                                                            <button
                                                                key={panel.value}
                                                                type="button"
                                                                role="tab"
                                                                aria-selected={selectedGroupPanel === panel.value}
                                                                className={`pub2-group-panel-tab${selectedGroupPanel === panel.value ? ' is-active' : ''}`}
                                                                onClick={() => setSelectedGroupPanel(panel.value)}
                                                            >
                                                                <Icon size={15} aria-hidden="true" />
                                                                {panel.label}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            )}

                                            <div className="pub2-group-panel" role="tabpanel">
                                                {selectedGroupPanel === 'overview' && (
                                                    <Grid templateColumns="repeat(6, minmax(0, 1fr))" gap={3}>
                                                        <GridItem colSpan={{ base: 6, md: 2 }}>
                                                            <FormControl>
                                                                <FormLabel>Group Name</FormLabel>
                                                                <Input
                                                                    value={group.name || ''}
                                                                    onChange={(e) =>
                                                                        updateGroup(groupIndex, {
                                                                            name: e.target.value,
                                                                        })
                                                                    }
                                                                    placeholder="PS-OCT"
                                                                />
                                                            </FormControl>
                                                        </GridItem>
                                                        <GridItem colSpan={{ base: 6, md: 4 }}>
                                                            {isBrainlifeAdmin ? (
                                                                <Box className="s3-admin-fields">
                                                                    <div className="s3-admin-fields-label">
                                                                        Brainlife admin only
                                                                    </div>
                                                                    <Grid
                                                                        templateColumns="repeat(2, minmax(0, 1fr))"
                                                                        gap={3}
                                                                    >
                                                                        <GridItem>
                                                                            <FormControl>
                                                                                <FormLabel>S3 Bucket</FormLabel>
                                                                                <Input
                                                                                    value={group.s3bucket || ''}
                                                                                    onChange={(e) =>
                                                                                        updateGroup(groupIndex, {
                                                                                            s3bucket: e.target.value,
                                                                                        })
                                                                                    }
                                                                                    placeholder="apex-connects"
                                                                                />
                                                                            </FormControl>
                                                                        </GridItem>
                                                                        <GridItem>
                                                                            <FormControl>
                                                                                <FormLabel>S3 Prefix</FormLabel>
                                                                                <Input
                                                                                    value={group.s3prefix || ''}
                                                                                    onChange={(e) =>
                                                                                        updateGroup(groupIndex, {
                                                                                            s3prefix: e.target.value,
                                                                                        })
                                                                                    }
                                                                                    placeholder="CMC/dMRI/"
                                                                                />
                                                                            </FormControl>
                                                                        </GridItem>
                                                                    </Grid>
                                                                </Box>
                                                            ) : (
                                                                <div className="s3-admin-readonly">
                                                                    Storage is managed by a brainlife administrator.
                                                                    {(group.s3bucket || group.s3prefix) && (
                                                                        <Box mt={2} fontSize="sm" color="gray.700">
                                                                            <strong>{group.s3bucket || '—'}</strong>
                                                                            {group.s3prefix
                                                                                ? ` / ${group.s3prefix}`
                                                                                : ''}
                                                                        </Box>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </GridItem>
                                                        <GridItem colSpan={6}>
                                                            <FormControl>
                                                                <FormLabel>Short Description</FormLabel>
                                                                <Textarea
                                                                    rows={2}
                                                                    value={group.desc || ''}
                                                                    onChange={(e) =>
                                                                        updateGroup(groupIndex, {
                                                                            desc: e.target.value,
                                                                        })
                                                                    }
                                                                />
                                                            </FormControl>
                                                        </GridItem>
                                                        <GridItem colSpan={6}>
                                                            <FormControl>
                                                                <FormLabel>Detailed description</FormLabel>
                                                                <Textarea
                                                                    rows={5}
                                                                    value={group.readme || ''}
                                                                    onChange={(e) =>
                                                                        updateGroup(groupIndex, {
                                                                            readme: e.target.value,
                                                                        })
                                                                    }
                                                                />
                                                            </FormControl>
                                                        </GridItem>
                                                    </Grid>
                                                )}

                                                {selectedGroupPanel === 'people' && (
                                                    <>
                                                        <Box mt={4}>
                                                            <Text fontWeight="semibold" mb={2}>
                                                                Affiliations
                                                            </Text>
                                                            <div className="pub2-affiliation-list">
                                                                {(group.affiliations || []).map(
                                                                    (affiliation, affiliationIndex) => (
                                                                        <div
                                                                            key={affiliationIndex}
                                                                            className="pub2-affiliation-row"
                                                                        >
                                                                            <Input
                                                                                value={affiliation}
                                                                                aria-label={`Affiliation ${affiliationIndex + 1}`}
                                                                                title={affiliation}
                                                                                onChange={(e) => {
                                                                                    const affiliations = updateAt(
                                                                                        group.affiliations || [],
                                                                                        affiliationIndex,
                                                                                        e.target.value
                                                                                    );
                                                                                    updateGroup(groupIndex, {
                                                                                        affiliations,
                                                                                    });
                                                                                }}
                                                                            />
                                                                            <IconButton
                                                                                aria-label="Remove affiliation"
                                                                                size="sm"
                                                                                icon={<DeleteIcon />}
                                                                                onClick={() => {
                                                                                    const affiliations = [
                                                                                        ...(group.affiliations || []),
                                                                                    ];
                                                                                    affiliations.splice(
                                                                                        affiliationIndex,
                                                                                        1
                                                                                    );
                                                                                    const authors = (
                                                                                        group.authors || []
                                                                                    ).map((author) => {
                                                                                        const normalized: IPublicationGroupAuthor =
                                                                                            typeof author === 'string'
                                                                                                ? {
                                                                                                      name: author,
                                                                                                      aff: [],
                                                                                                  }
                                                                                                : author;
                                                                                        return {
                                                                                            ...normalized,
                                                                                            aff: (normalized.aff || [])
                                                                                                .filter(
                                                                                                    (idx) =>
                                                                                                        idx !==
                                                                                                        affiliationIndex
                                                                                                )
                                                                                                .map((idx) =>
                                                                                                    idx >
                                                                                                    affiliationIndex
                                                                                                        ? idx - 1
                                                                                                        : idx
                                                                                                ),
                                                                                        };
                                                                                    });
                                                                                    updateGroup(groupIndex, {
                                                                                        affiliations,
                                                                                        authors,
                                                                                    });
                                                                                }}
                                                                            />
                                                                        </div>
                                                                    )
                                                                )}
                                                            </div>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                leftIcon={<AddIcon />}
                                                                onClick={() =>
                                                                    updateGroup(groupIndex, {
                                                                        affiliations: [
                                                                            ...(group.affiliations || []),
                                                                            '',
                                                                        ],
                                                                    })
                                                                }
                                                            >
                                                                Add Affiliation
                                                            </Button>
                                                        </Box>
                                                        <Box mt={4}>
                                                            <Text fontWeight="semibold" mb={2}>
                                                                Authors
                                                            </Text>
                                                            <div className="pub2-author-help">
                                                                Select one or more affiliations for each author.
                                                            </div>
                                                            <div className="pub2-author-list">
                                                                <div
                                                                    className="pub2-author-list-header"
                                                                    aria-hidden="true"
                                                                >
                                                                    <span />
                                                                    <span>Name</span>
                                                                    <span>Affiliations</span>
                                                                    <span />
                                                                </div>
                                                                {(group.authors || []).map((author, authorIndex) => {
                                                                    const normalized: IPublicationGroupAuthor =
                                                                        typeof author === 'string'
                                                                            ? { name: author, aff: [] }
                                                                            : author;
                                                                    const selectedAffiliationNames = (
                                                                        normalized.aff || []
                                                                    ).map((affiliationIndex) => {
                                                                        const name =
                                                                            group.affiliations?.[affiliationIndex];
                                                                        return (
                                                                            name?.trim() ||
                                                                            `Affiliation ${affiliationIndex + 1}`
                                                                        );
                                                                    });
                                                                    const affiliationSummary =
                                                                        selectedAffiliationNames.length === 0
                                                                            ? 'No affiliations'
                                                                            : selectedAffiliationNames.length === 1
                                                                              ? selectedAffiliationNames[0]
                                                                              : `${selectedAffiliationNames.length} affiliations`;
                                                                    const authorLabel =
                                                                        normalized.name?.trim() ||
                                                                        `author ${authorIndex + 1}`;
                                                                    return (
                                                                        <div
                                                                            className="pub2-author-row"
                                                                            key={authorIndex}
                                                                        >
                                                                            <div className="pub2-author-move-buttons">
                                                                                <button
                                                                                    type="button"
                                                                                    className="pub2-icon-btn"
                                                                                    aria-label={`Move ${authorLabel} up`}
                                                                                    onClick={() =>
                                                                                        updateGroup(groupIndex, {
                                                                                            authors: moveItem(
                                                                                                group.authors || [],
                                                                                                authorIndex,
                                                                                                -1
                                                                                            ),
                                                                                        })
                                                                                    }
                                                                                    disabled={authorIndex === 0}
                                                                                >
                                                                                    <ChevronUp size={14} />
                                                                                </button>
                                                                                <button
                                                                                    type="button"
                                                                                    className="pub2-icon-btn"
                                                                                    aria-label={`Move ${authorLabel} down`}
                                                                                    onClick={() =>
                                                                                        updateGroup(groupIndex, {
                                                                                            authors: moveItem(
                                                                                                group.authors || [],
                                                                                                authorIndex,
                                                                                                1
                                                                                            ),
                                                                                        })
                                                                                    }
                                                                                    disabled={
                                                                                        authorIndex ===
                                                                                        (group.authors || []).length - 1
                                                                                    }
                                                                                >
                                                                                    <ChevronDown size={14} />
                                                                                </button>
                                                                            </div>
                                                                            <Input
                                                                                value={normalized.name || ''}
                                                                                placeholder="Author name"
                                                                                aria-label={`Author ${authorIndex + 1} name`}
                                                                                onChange={(e) => {
                                                                                    const authors = updateAt(
                                                                                        group.authors || [],
                                                                                        authorIndex,
                                                                                        {
                                                                                            ...normalized,
                                                                                            name: e.target.value,
                                                                                        }
                                                                                    );
                                                                                    updateGroup(groupIndex, {
                                                                                        authors,
                                                                                    });
                                                                                }}
                                                                            />
                                                                            <Menu closeOnSelect={false}>
                                                                                <MenuButton
                                                                                    as={Button}
                                                                                    variant="outline"
                                                                                    size="sm"
                                                                                    rightIcon={
                                                                                        <ChevronDown size={14} />
                                                                                    }
                                                                                    className="pub2-author-affiliation-button"
                                                                                    aria-label={`Affiliations for ${authorLabel}`}
                                                                                    title={
                                                                                        selectedAffiliationNames.join(
                                                                                            ', '
                                                                                        ) || 'No affiliations selected'
                                                                                    }
                                                                                    isDisabled={
                                                                                        (group.affiliations || [])
                                                                                            .length === 0
                                                                                    }
                                                                                >
                                                                                    <span className="pub2-author-affiliation-summary">
                                                                                        {affiliationSummary}
                                                                                    </span>
                                                                                </MenuButton>
                                                                                <MenuList
                                                                                    minW="0"
                                                                                    className="pub2-affiliation-menu"
                                                                                >
                                                                                    <MenuOptionGroup
                                                                                        type="checkbox"
                                                                                        value={(
                                                                                            normalized.aff || []
                                                                                        ).map(String)}
                                                                                        onChange={(values) => {
                                                                                            const selectedValues =
                                                                                                typeof values ===
                                                                                                'string'
                                                                                                    ? [values]
                                                                                                    : values;
                                                                                            const authors = updateAt(
                                                                                                group.authors || [],
                                                                                                authorIndex,
                                                                                                {
                                                                                                    ...normalized,
                                                                                                    aff: selectedValues
                                                                                                        .map(Number)
                                                                                                        .sort(
                                                                                                            (a, b) =>
                                                                                                                a - b
                                                                                                        ),
                                                                                                }
                                                                                            );
                                                                                            updateGroup(groupIndex, {
                                                                                                authors,
                                                                                            });
                                                                                        }}
                                                                                    >
                                                                                        {(group.affiliations || []).map(
                                                                                            (affiliation, affIndex) => {
                                                                                                const affiliationLabel =
                                                                                                    affiliation.trim() ||
                                                                                                    `Affiliation ${affIndex + 1}`;
                                                                                                return (
                                                                                                    <MenuItemOption
                                                                                                        key={affIndex}
                                                                                                        value={String(
                                                                                                            affIndex
                                                                                                        )}
                                                                                                        className="pub2-affiliation-option"
                                                                                                    >
                                                                                                        <span
                                                                                                            className="pub2-affiliation-option-label"
                                                                                                            title={
                                                                                                                affiliationLabel
                                                                                                            }
                                                                                                        >
                                                                                                            {
                                                                                                                affiliationLabel
                                                                                                            }
                                                                                                        </span>
                                                                                                    </MenuItemOption>
                                                                                                );
                                                                                            }
                                                                                        )}
                                                                                    </MenuOptionGroup>
                                                                                </MenuList>
                                                                            </Menu>
                                                                            <IconButton
                                                                                aria-label={`Remove ${authorLabel}`}
                                                                                size="sm"
                                                                                icon={<DeleteIcon />}
                                                                                onClick={() => {
                                                                                    const authors = [
                                                                                        ...(group.authors || []),
                                                                                    ];
                                                                                    authors.splice(authorIndex, 1);
                                                                                    updateGroup(groupIndex, {
                                                                                        authors,
                                                                                    });
                                                                                }}
                                                                            />
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                leftIcon={<AddIcon />}
                                                                onClick={() =>
                                                                    updateGroup(groupIndex, {
                                                                        authors: [
                                                                            ...(group.authors || []),
                                                                            {
                                                                                name: '',
                                                                                aff: [],
                                                                            } as IPublicationGroupAuthor,
                                                                        ],
                                                                    })
                                                                }
                                                            >
                                                                Add Author
                                                            </Button>
                                                        </Box>
                                                    </>
                                                )}

                                                {selectedGroupPanel === 'data' && (
                                                    <>
                                                        <Box mt={4}>
                                                            <Text fontWeight="semibold" mb={2}>
                                                                Files
                                                            </Text>
                                                            <Text fontSize="sm" color="gray.600" mb={3}>
                                                                Use one shared file list or organize files into subject
                                                                tabs.
                                                            </Text>
                                                            {cohortChoices.length > 0 && (
                                                                <FormControl maxW="520px" mb={4}>
                                                                    <FormLabel fontSize="sm">
                                                                        Cohorts to publish
                                                                    </FormLabel>
                                                                    <Select
                                                                        value={
                                                                            group.cohortRestrict ? 'restrict' : 'all'
                                                                        }
                                                                        onChange={(event) =>
                                                                            updateGroup(groupIndex, {
                                                                                cohortRestrict:
                                                                                    event.target.value === 'restrict',
                                                                            })
                                                                        }
                                                                    >
                                                                        <option value="all">All cohorts</option>
                                                                        <option value="restrict">
                                                                            Only selected cohorts
                                                                        </option>
                                                                    </Select>
                                                                    <HStack mt={2} spacing={4} flexWrap="wrap">
                                                                        {cohortChoices.map(([cohort, count]) => (
                                                                            <Checkbox
                                                                                key={cohort}
                                                                                isDisabled={!group.cohortRestrict}
                                                                                isChecked={(
                                                                                    group.allowedCohorts || []
                                                                                ).includes(cohort)}
                                                                                onChange={(event) => {
                                                                                    const allowed = new Set(
                                                                                        group.allowedCohorts || []
                                                                                    );
                                                                                    if (event.target.checked)
                                                                                        allowed.add(cohort);
                                                                                    else allowed.delete(cohort);
                                                                                    updateGroup(groupIndex, {
                                                                                        allowedCohorts:
                                                                                            Array.from(allowed),
                                                                                    });
                                                                                }}
                                                                            >
                                                                                {count === null
                                                                                    ? cohort
                                                                                    : `${cohort} (${count})`}
                                                                            </Checkbox>
                                                                        ))}
                                                                    </HStack>
                                                                    {cohortSummaryQuery.isError && (
                                                                        <Text mt={1} fontSize="xs" color="orange.700">
                                                                            Project cohort counts could not be loaded.
                                                                            Saved cohort choices remain available.
                                                                        </Text>
                                                                    )}
                                                                    <Text
                                                                        mt={1}
                                                                        fontSize="xs"
                                                                        color={
                                                                            group.cohortRestrict &&
                                                                            !group.allowedCohorts?.length
                                                                                ? 'red.600'
                                                                                : 'gray.600'
                                                                        }
                                                                    >
                                                                        {group.cohortRestrict
                                                                            ? group.allowedCohorts?.length
                                                                                ? 'Only checked cohorts appear in the public dataset tree.'
                                                                                : 'No cohorts selected. Cohort-tagged datasets will be hidden.'
                                                                            : 'Every cohort in this project is published.'}
                                                                    </Text>
                                                                </FormControl>
                                                            )}
                                                            <FormControl maxW="520px" mb={3}>
                                                                <FormLabel fontSize="sm">File organization</FormLabel>
                                                                <Select
                                                                    value={group.groupBySubject ? 'subject' : 'flat'}
                                                                    onChange={(event) =>
                                                                        updateGroup(groupIndex, {
                                                                            groupBySubject:
                                                                                event.target.value === 'subject',
                                                                        })
                                                                    }
                                                                >
                                                                    <option value="flat">Shared file list</option>
                                                                    <option value="subject">Organize by subject</option>
                                                                </Select>
                                                                <Text mt={1} fontSize="xs" color="gray.600">
                                                                    Organization changes how files are presented, not
                                                                    which files are published.
                                                                </Text>
                                                            </FormControl>
                                                            {subjects.length > 0 && activeSubject ? (
                                                                <div className="pub2-subject-tabs-wrap">
                                                                    <div className="pub2-subject-tab-strip">
                                                                        {subjects.map((subject, subjectIndex) => (
                                                                            <button
                                                                                key={`${subject.label || 'subject'}-${subjectIndex}`}
                                                                                type="button"
                                                                                className={`pub2-subject-tab${subjectIndex === activeSubjectIndex ? ' is-active' : ''}`}
                                                                                onClick={() =>
                                                                                    setActiveSubjectTabByGroup(
                                                                                        (current) => ({
                                                                                            ...current,
                                                                                            [groupIndex]: subjectIndex,
                                                                                        })
                                                                                    )
                                                                                }
                                                                            >
                                                                                <span>
                                                                                    {subject.label ||
                                                                                        `Subject ${subjectIndex + 1}`}
                                                                                </span>
                                                                                {!!subject.paths?.length && (
                                                                                    <span className="pub2-subject-tab-count">
                                                                                        {subject.paths.length}
                                                                                    </span>
                                                                                )}
                                                                            </button>
                                                                        ))}
                                                                        <button
                                                                            type="button"
                                                                            className="pub2-subject-tab-add"
                                                                            onClick={() => addSubject(groupIndex)}
                                                                        >
                                                                            <AddIcon boxSize={3} />
                                                                            Add
                                                                        </button>
                                                                    </div>
                                                                    <div className="pub2-subject-pane-header">
                                                                        <Input
                                                                            size="sm"
                                                                            maxW="240px"
                                                                            value={activeSubject.label || ''}
                                                                            placeholder={`Subject label (e.g. Subject ${activeSubjectIndex + 1})`}
                                                                            aria-label="Subject label"
                                                                            onChange={(event) =>
                                                                                updateSubject(
                                                                                    groupIndex,
                                                                                    activeSubjectIndex,
                                                                                    {
                                                                                        label: event.target.value,
                                                                                    }
                                                                                )
                                                                            }
                                                                        />
                                                                        <span className="pub2-subject-path-count">
                                                                            {activeSubject.paths?.length
                                                                                ? `${activeSubject.paths.length} item(s) selected`
                                                                                : 'No files selected'}
                                                                        </span>
                                                                        <button
                                                                            type="button"
                                                                            className="pub2-subject-remove"
                                                                            onClick={() =>
                                                                                removeSubject(
                                                                                    groupIndex,
                                                                                    activeSubjectIndex
                                                                                )
                                                                            }
                                                                        >
                                                                            <DeleteIcon boxSize={3} />
                                                                            Remove
                                                                        </button>
                                                                    </div>
                                                                    <div className="pub2-subject-pane-body">
                                                                        {!!group.s3bucket && !!group.s3prefix ? (
                                                                            <PublicS3PathBrowser
                                                                                key={`${groupIndex}-${activeSubjectIndex}`}
                                                                                bucketName={
                                                                                    group.s3bucket || 'apex-connects'
                                                                                }
                                                                                rootPrefix={group.s3prefix || ''}
                                                                                selectedPaths={
                                                                                    activeSubject.paths || []
                                                                                }
                                                                                onChange={(paths) =>
                                                                                    updateSubject(
                                                                                        groupIndex,
                                                                                        activeSubjectIndex,
                                                                                        { paths }
                                                                                    )
                                                                                }
                                                                            />
                                                                        ) : (
                                                                            <div className="pub2-dataset-placeholder">
                                                                                Set the S3 bucket and prefix to browse
                                                                                public files for this subject.
                                                                            </div>
                                                                        )}
                                                                        <Textarea
                                                                            mt={3}
                                                                            rows={4}
                                                                            placeholder="One path per line"
                                                                            value={(activeSubject.paths || []).join(
                                                                                '\n'
                                                                            )}
                                                                            onChange={(event) =>
                                                                                updateSubject(
                                                                                    groupIndex,
                                                                                    activeSubjectIndex,
                                                                                    {
                                                                                        paths: parseLines(
                                                                                            event.target.value
                                                                                        ),
                                                                                    }
                                                                                )
                                                                            }
                                                                        />
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <>
                                                                    {!!group.s3bucket && !!group.s3prefix ? (
                                                                        <PublicS3PathBrowser
                                                                            bucketName={
                                                                                group.s3bucket || 'apex-connects'
                                                                            }
                                                                            rootPrefix={group.s3prefix || ''}
                                                                            selectedPaths={group.selectedPaths || []}
                                                                            onChange={(paths) =>
                                                                                updateGroup(groupIndex, {
                                                                                    selectedPaths: paths,
                                                                                })
                                                                            }
                                                                        />
                                                                    ) : (
                                                                        <div className="pub2-dataset-placeholder">
                                                                            Set the S3 bucket and prefix to browse
                                                                            public files for this group.
                                                                        </div>
                                                                    )}
                                                                    <Text mt={2} fontSize="xs" color="gray.600">
                                                                        Select files directly, or add subjects to
                                                                        organize paths into public tabs.
                                                                    </Text>
                                                                    <Button
                                                                        mt={2}
                                                                        size="sm"
                                                                        variant="outline"
                                                                        leftIcon={<AddIcon />}
                                                                        onClick={() => addSubject(groupIndex)}
                                                                    >
                                                                        Add Subject
                                                                    </Button>
                                                                    <Textarea
                                                                        mt={3}
                                                                        rows={4}
                                                                        placeholder="One path per line"
                                                                        value={(group.selectedPaths || []).join('\n')}
                                                                        onChange={(event) =>
                                                                            updateGroup(groupIndex, {
                                                                                selectedPaths: parseLines(
                                                                                    event.target.value
                                                                                ),
                                                                            })
                                                                        }
                                                                    />
                                                                </>
                                                            )}
                                                        </Box>

                                                        <Box mt={4}>
                                                            <Text fontWeight="semibold" mb={2}>
                                                                Usage notes
                                                            </Text>
                                                            <Textarea
                                                                rows={4}
                                                                placeholder="Describe how to work with this dataset."
                                                                value={group.usageNotes || ''}
                                                                onChange={(e) =>
                                                                    updateGroup(groupIndex, {
                                                                        usageNotes: e.target.value,
                                                                    })
                                                                }
                                                            />
                                                        </Box>
                                                    </>
                                                )}

                                                {selectedGroupPanel === 'media' && (
                                                    <>
                                                        <Box mt={4}>
                                                            <Text fontWeight="semibold" mb={2}>
                                                                Add media
                                                            </Text>
                                                            <Text fontSize="sm" color="gray.600" mb={3}>
                                                                Choose a media type to add.
                                                            </Text>
                                                            <Grid templateColumns="repeat(6, minmax(0, 1fr))" gap={3}>
                                                                <GridItem colSpan={{ base: 6, md: 3 }}>
                                                                    <FormControl>
                                                                        <FormLabel>Media type</FormLabel>
                                                                        <Select
                                                                            value={
                                                                                mediaDraftTypeByGroup[groupIndex] ||
                                                                                'interactive'
                                                                            }
                                                                            onChange={(e) =>
                                                                                setMediaDraftTypeByGroup((prev) => ({
                                                                                    ...prev,
                                                                                    [groupIndex]: e.target
                                                                                        .value as MediaDraftType,
                                                                                }))
                                                                            }
                                                                        >
                                                                            {MEDIA_TYPE_OPTIONS.map((option) => (
                                                                                <option
                                                                                    key={option.value}
                                                                                    value={option.value}
                                                                                >
                                                                                    {option.label}
                                                                                </option>
                                                                            ))}
                                                                        </Select>
                                                                    </FormControl>
                                                                </GridItem>
                                                                <GridItem colSpan={{ base: 6, md: 3 }}>
                                                                    <FormControl>
                                                                        <FormLabel visibility="hidden">
                                                                            Add media item
                                                                        </FormLabel>
                                                                        <Button
                                                                            leftIcon={<AddIcon />}
                                                                            onClick={() =>
                                                                                addMediaItem(
                                                                                    groupIndex,
                                                                                    mediaDraftTypeByGroup[groupIndex] ||
                                                                                        'interactive'
                                                                                )
                                                                            }
                                                                        >
                                                                            Add media item
                                                                        </Button>
                                                                    </FormControl>
                                                                </GridItem>
                                                                <GridItem colSpan={6}>
                                                                    <div className="pub2-media-help-card">
                                                                        <div className="pub2-media-help-title">
                                                                            {
                                                                                MEDIA_TYPE_OPTIONS.find(
                                                                                    (option) =>
                                                                                        option.value ===
                                                                                        (mediaDraftTypeByGroup[
                                                                                            groupIndex
                                                                                        ] || 'interactive')
                                                                                )?.label
                                                                            }
                                                                        </div>
                                                                        <div>
                                                                            {
                                                                                MEDIA_TYPE_OPTIONS.find(
                                                                                    (option) =>
                                                                                        option.value ===
                                                                                        (mediaDraftTypeByGroup[
                                                                                            groupIndex
                                                                                        ] || 'interactive')
                                                                                )?.help
                                                                            }
                                                                        </div>
                                                                        <div className="pub2-media-help-example">
                                                                            {
                                                                                MEDIA_TYPE_OPTIONS.find(
                                                                                    (option) =>
                                                                                        option.value ===
                                                                                        (mediaDraftTypeByGroup[
                                                                                            groupIndex
                                                                                        ] || 'interactive')
                                                                                )?.example
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                </GridItem>
                                                            </Grid>
                                                        </Box>

                                                        {(group.visualizations || []).length > 0 && (
                                                            <Box mt={4}>
                                                                <Text fontWeight="semibold" mb={2}>
                                                                    Image (JPEG, PNG, etc)
                                                                </Text>
                                                                <Text fontSize="xs" color="gray.600" mb={2}>
                                                                    Upload or reference static image URLs with optional
                                                                    captions.
                                                                </Text>
                                                                {(group.visualizations || []).map(
                                                                    (visualization, visualizationIndex) => (
                                                                        <HStack
                                                                            key={visualizationIndex}
                                                                            mb={2}
                                                                            align="stretch"
                                                                        >
                                                                            <Input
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
                                                                            />
                                                                            <Input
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
                                                                            />
                                                                            <IconButton
                                                                                aria-label="Remove visualization"
                                                                                size="sm"
                                                                                icon={<DeleteIcon />}
                                                                                onClick={() => {
                                                                                    const visualizations = [
                                                                                        ...(group.visualizations || []),
                                                                                    ];
                                                                                    visualizations.splice(
                                                                                        visualizationIndex,
                                                                                        1
                                                                                    );
                                                                                    updateGroup(groupIndex, {
                                                                                        visualizations,
                                                                                    });
                                                                                }}
                                                                            />
                                                                        </HStack>
                                                                    )
                                                                )}
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    leftIcon={<AddIcon />}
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
                                                            </Box>
                                                        )}

                                                        {((group.interactiveVisualizations || []).length > 0 ||
                                                            interactiveAddOpenByGroup[groupIndex]) && (
                                                            <Box mt={4}>
                                                                <Text fontWeight="semibold" mb={2}>
                                                                    Interactive Viewer
                                                                </Text>
                                                                <Text fontSize="xs" color="gray.600" mb={2}>
                                                                    Choose a dataset from this project first, then
                                                                    choose a supported web viewer for that
                                                                    dataset&apos;s datatype.
                                                                </Text>

                                                                {interactiveAddOpenByGroup[groupIndex] && (
                                                                    <Box className="pub2-media-help-card" mb={3}>
                                                                        <Grid
                                                                            templateColumns="repeat(6, minmax(0, 1fr))"
                                                                            gap={3}
                                                                        >
                                                                            <GridItem colSpan={6}>
                                                                                <FormControl>
                                                                                    <FormLabel fontSize="sm">
                                                                                        1. Select Dataset
                                                                                    </FormLabel>
                                                                                    <Select
                                                                                        value={
                                                                                            interactiveAddDatasetIdByGroup[
                                                                                                groupIndex
                                                                                            ] || ''
                                                                                        }
                                                                                        placeholder={
                                                                                            interactiveDatasetsQuery.isLoading
                                                                                                ? 'Loading datasets...'
                                                                                                : 'Choose dataset'
                                                                                        }
                                                                                        onChange={(e) =>
                                                                                            onInteractiveDatasetChosen(
                                                                                                groupIndex,
                                                                                                e.target.value
                                                                                            )
                                                                                        }
                                                                                        isDisabled={
                                                                                            interactiveDatasetsQuery.isLoading
                                                                                        }
                                                                                    >
                                                                                        {Object.entries(
                                                                                            interactiveDatasetsByDatatype
                                                                                        ).map(
                                                                                            ([
                                                                                                datatypeName,
                                                                                                datasets,
                                                                                            ]) => (
                                                                                                <optgroup
                                                                                                    key={datatypeName}
                                                                                                    label={datatypeName}
                                                                                                >
                                                                                                    {datasets.map(
                                                                                                        (dataset) => (
                                                                                                            <option
                                                                                                                key={
                                                                                                                    dataset._id
                                                                                                                }
                                                                                                                value={
                                                                                                                    dataset._id
                                                                                                                }
                                                                                                            >
                                                                                                                {interactiveDatasetLabel(
                                                                                                                    dataset
                                                                                                                )}
                                                                                                            </option>
                                                                                                        )
                                                                                                    )}
                                                                                                </optgroup>
                                                                                            )
                                                                                        )}
                                                                                    </Select>
                                                                                    {interactiveDatasetsQuery.isError && (
                                                                                        <Alert
                                                                                            status="error"
                                                                                            mt={2}
                                                                                            size="sm"
                                                                                        >
                                                                                            <AlertIcon />
                                                                                            Datasets could not be
                                                                                            loaded. Try opening the
                                                                                            selector again.
                                                                                        </Alert>
                                                                                    )}
                                                                                    {!interactiveDatasetsQuery.isLoading &&
                                                                                        !interactiveDatasetsQuery.isError &&
                                                                                        availableInteractiveDatasets.length ===
                                                                                            0 && (
                                                                                            <Text
                                                                                                mt={2}
                                                                                                fontSize="xs"
                                                                                                color="gray.600"
                                                                                            >
                                                                                                No stored datasets with
                                                                                                publishable S3 data are
                                                                                                available in this
                                                                                                project.
                                                                                            </Text>
                                                                                        )}
                                                                                </FormControl>
                                                                            </GridItem>
                                                                            {!!interactiveAddDatasetIdByGroup[
                                                                                groupIndex
                                                                            ] && (
                                                                                <GridItem colSpan={6}>
                                                                                    <FormControl>
                                                                                        <FormLabel fontSize="sm">
                                                                                            2. Select Viewer
                                                                                        </FormLabel>
                                                                                        {interactiveDatatypeLoadingById.get(
                                                                                            interactiveDatasetDatatypeId(
                                                                                                interactiveDatasetById.get(
                                                                                                    interactiveAddDatasetIdByGroup[
                                                                                                        groupIndex
                                                                                                    ]
                                                                                                )
                                                                                            )
                                                                                        ) ? (
                                                                                            <Text
                                                                                                fontSize="sm"
                                                                                                color="gray.600"
                                                                                            >
                                                                                                Loading viewers...
                                                                                            </Text>
                                                                                        ) : interactiveDatatypeErrorById.get(
                                                                                              interactiveDatasetDatatypeId(
                                                                                                  interactiveDatasetById.get(
                                                                                                      interactiveAddDatasetIdByGroup[
                                                                                                          groupIndex
                                                                                                      ]
                                                                                                  )
                                                                                              )
                                                                                          ) ? (
                                                                                            <Alert
                                                                                                status="error"
                                                                                                size="sm"
                                                                                            >
                                                                                                <AlertIcon />
                                                                                                Viewers could not be
                                                                                                loaded for this
                                                                                                datatype.
                                                                                            </Alert>
                                                                                        ) : interactiveViewerOptionsForGroup(
                                                                                              groupIndex
                                                                                          ).length > 0 ? (
                                                                                            <div className="pub2-interactive-viewer-options">
                                                                                                {interactiveViewerOptionsForGroup(
                                                                                                    groupIndex
                                                                                                ).map((ui) => (
                                                                                                    <button
                                                                                                        key={
                                                                                                            ui._id ||
                                                                                                            ui.ui
                                                                                                        }
                                                                                                        type="button"
                                                                                                        className="pub2-interactive-viewer-option"
                                                                                                        onClick={() =>
                                                                                                            addInteractiveViewerFromDataset(
                                                                                                                groupIndex,
                                                                                                                ui.ui ||
                                                                                                                    ''
                                                                                                            )
                                                                                                        }
                                                                                                    >
                                                                                                        {ui.avatar && (
                                                                                                            <img
                                                                                                                src={
                                                                                                                    ui.avatar
                                                                                                                }
                                                                                                                alt=""
                                                                                                            />
                                                                                                        )}
                                                                                                        <span>
                                                                                                            <strong>
                                                                                                                {ui.name ||
                                                                                                                    ui.ui}
                                                                                                            </strong>
                                                                                                            {ui.desc && (
                                                                                                                <small>
                                                                                                                    {
                                                                                                                        ui.desc
                                                                                                                    }
                                                                                                                </small>
                                                                                                            )}
                                                                                                        </span>
                                                                                                    </button>
                                                                                                ))}
                                                                                            </div>
                                                                                        ) : (
                                                                                            <Text
                                                                                                fontSize="sm"
                                                                                                color="gray.600"
                                                                                            >
                                                                                                No web-based viewers
                                                                                                available for this
                                                                                                datatype.
                                                                                            </Text>
                                                                                        )}
                                                                                    </FormControl>
                                                                                </GridItem>
                                                                            )}
                                                                            <GridItem colSpan={6}>
                                                                                <Button
                                                                                    size="sm"
                                                                                    variant="outline"
                                                                                    onClick={() => {
                                                                                        setInteractiveAddOpenByGroup(
                                                                                            (prev) => ({
                                                                                                ...prev,
                                                                                                [groupIndex]: false,
                                                                                            })
                                                                                        );
                                                                                        setInteractiveAddDatasetIdByGroup(
                                                                                            (prev) => ({
                                                                                                ...prev,
                                                                                                [groupIndex]: '',
                                                                                            })
                                                                                        );
                                                                                    }}
                                                                                >
                                                                                    Cancel
                                                                                </Button>
                                                                            </GridItem>
                                                                        </Grid>
                                                                    </Box>
                                                                )}

                                                                {(group.interactiveVisualizations || []).map(
                                                                    (visualization, visualizationIndex) => (
                                                                        <Box
                                                                            key={visualizationIndex}
                                                                            borderWidth="1px"
                                                                            borderRadius="md"
                                                                            p={3}
                                                                            mb={2}
                                                                        >
                                                                            <Grid
                                                                                templateColumns="repeat(6, minmax(0, 1fr))"
                                                                                gap={2}
                                                                            >
                                                                                <GridItem colSpan={{ base: 6, md: 2 }}>
                                                                                    <Text
                                                                                        fontSize="xs"
                                                                                        color="gray.600"
                                                                                    >
                                                                                        Viewer
                                                                                    </Text>
                                                                                    <Text fontWeight="semibold">
                                                                                        {visualization.viewer ||
                                                                                            'Unknown viewer'}
                                                                                    </Text>
                                                                                    <Text
                                                                                        fontSize="xs"
                                                                                        color="gray.600"
                                                                                    >
                                                                                        {visualization.datatype ||
                                                                                            'Unknown datatype'}
                                                                                    </Text>
                                                                                </GridItem>
                                                                                <GridItem colSpan={{ base: 6, md: 3 }}>
                                                                                    <Text
                                                                                        fontSize="xs"
                                                                                        color="gray.600"
                                                                                    >
                                                                                        Dataset
                                                                                    </Text>
                                                                                    <Text
                                                                                        fontSize="sm"
                                                                                        wordBreak="break-word"
                                                                                    >
                                                                                        {interactiveDatasetById.has(
                                                                                            visualization.dataset_id ||
                                                                                                ''
                                                                                        )
                                                                                            ? interactiveDatasetLabel(
                                                                                                  interactiveDatasetById.get(
                                                                                                      visualization.dataset_id ||
                                                                                                          ''
                                                                                                  ) as InteractiveDataset
                                                                                              )
                                                                                            : visualization.dataset_id ||
                                                                                              'Dataset not recorded'}
                                                                                    </Text>
                                                                                    {savedInteractiveDatasetsQuery.isError && (
                                                                                        <Text
                                                                                            fontSize="xs"
                                                                                            color="orange.600"
                                                                                        >
                                                                                            Dataset details are
                                                                                            unavailable; the saved ID is
                                                                                            preserved.
                                                                                        </Text>
                                                                                    )}
                                                                                </GridItem>
                                                                                {visualization.autoload === false && (
                                                                                    <GridItem
                                                                                        colSpan={{ base: 6, md: 1 }}
                                                                                    >
                                                                                        <Input
                                                                                            value={
                                                                                                visualization.thumbnail ||
                                                                                                ''
                                                                                            }
                                                                                            placeholder="Thumbnail URL"
                                                                                            onChange={(e) => {
                                                                                                const interactiveVisualizations =
                                                                                                    updateAt(
                                                                                                        group.interactiveVisualizations ||
                                                                                                            [],
                                                                                                        visualizationIndex,
                                                                                                        {
                                                                                                            ...visualization,
                                                                                                            thumbnail:
                                                                                                                e.target
                                                                                                                    .value,
                                                                                                        } as IPublicationGroupInteractiveVisualization
                                                                                                    );
                                                                                                updateGroup(
                                                                                                    groupIndex,
                                                                                                    {
                                                                                                        interactiveVisualizations,
                                                                                                    }
                                                                                                );
                                                                                            }}
                                                                                        />
                                                                                    </GridItem>
                                                                                )}
                                                                                <GridItem colSpan={5}>
                                                                                    <Input
                                                                                        value={
                                                                                            visualization.caption || ''
                                                                                        }
                                                                                        placeholder="Caption"
                                                                                        onChange={(e) => {
                                                                                            const interactiveVisualizations =
                                                                                                updateAt(
                                                                                                    group.interactiveVisualizations ||
                                                                                                        [],
                                                                                                    visualizationIndex,
                                                                                                    {
                                                                                                        ...visualization,
                                                                                                        caption:
                                                                                                            e.target
                                                                                                                .value,
                                                                                                    } as IPublicationGroupInteractiveVisualization
                                                                                                );
                                                                                            updateGroup(groupIndex, {
                                                                                                interactiveVisualizations,
                                                                                            });
                                                                                        }}
                                                                                    />
                                                                                </GridItem>
                                                                                <GridItem colSpan={1}>
                                                                                    <IconButton
                                                                                        aria-label="Remove interactive viewer"
                                                                                        size="sm"
                                                                                        icon={<DeleteIcon />}
                                                                                        onClick={() => {
                                                                                            const interactiveVisualizations =
                                                                                                [
                                                                                                    ...(group.interactiveVisualizations ||
                                                                                                        []),
                                                                                                ];
                                                                                            interactiveVisualizations.splice(
                                                                                                visualizationIndex,
                                                                                                1
                                                                                            );
                                                                                            updateGroup(groupIndex, {
                                                                                                interactiveVisualizations,
                                                                                            });
                                                                                        }}
                                                                                    />
                                                                                </GridItem>
                                                                                <GridItem colSpan={6}>
                                                                                    <Checkbox
                                                                                        isChecked={
                                                                                            visualization.autoload !==
                                                                                            false
                                                                                        }
                                                                                        onChange={(e) => {
                                                                                            const interactiveVisualizations =
                                                                                                updateAt(
                                                                                                    group.interactiveVisualizations ||
                                                                                                        [],
                                                                                                    visualizationIndex,
                                                                                                    {
                                                                                                        ...visualization,
                                                                                                        autoload:
                                                                                                            e.target
                                                                                                                .checked,
                                                                                                    }
                                                                                                );
                                                                                            updateGroup(groupIndex, {
                                                                                                interactiveVisualizations,
                                                                                            });
                                                                                        }}
                                                                                    >
                                                                                        Load automatically
                                                                                    </Checkbox>
                                                                                </GridItem>
                                                                            </Grid>
                                                                        </Box>
                                                                    )
                                                                )}
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    leftIcon={<AddIcon />}
                                                                    onClick={() =>
                                                                        addMediaItem(groupIndex, 'interactive')
                                                                    }
                                                                    isDisabled={
                                                                        (group.interactiveVisualizations || [])
                                                                            .length >= 5
                                                                    }
                                                                >
                                                                    Add Interactive Viewer
                                                                </Button>
                                                                <Text mt={1} fontSize="xs" color="gray.600">
                                                                    Up to 5 per group. Only web-based viewers are
                                                                    supported.
                                                                </Text>
                                                            </Box>
                                                        )}

                                                        {(group.viewerLinks || []).length > 0 && (
                                                            <Box mt={4}>
                                                                <Text fontWeight="semibold" mb={2}>
                                                                    External Link Viewer (iframe)
                                                                </Text>
                                                                <Text fontSize="xs" color="gray.600" mb={2}>
                                                                    Use this when you already host a viewer URL (for
                                                                    example web Neuroglancer or web NiiVue) and want it
                                                                    embedded as a tab.
                                                                </Text>
                                                                {(group.viewerLinks || []).map(
                                                                    (viewerLink, viewerIndex) => (
                                                                        <HStack key={viewerIndex} mb={2}>
                                                                            <Input
                                                                                value={viewerLink.title || ''}
                                                                                placeholder="Tab label (e.g. Neuroglancer)"
                                                                                onChange={(e) => {
                                                                                    const viewerLinks = updateAt(
                                                                                        group.viewerLinks || [],
                                                                                        viewerIndex,
                                                                                        {
                                                                                            ...viewerLink,
                                                                                            title: e.target.value,
                                                                                        }
                                                                                    );
                                                                                    updateGroup(groupIndex, {
                                                                                        viewerLinks,
                                                                                    });
                                                                                }}
                                                                            />
                                                                            <Input
                                                                                value={viewerLink.url || ''}
                                                                                placeholder="https://my-viewer.org/session/abc123"
                                                                                onChange={(e) => {
                                                                                    const viewerLinks = updateAt(
                                                                                        group.viewerLinks || [],
                                                                                        viewerIndex,
                                                                                        {
                                                                                            ...viewerLink,
                                                                                            url: e.target.value,
                                                                                        }
                                                                                    );
                                                                                    updateGroup(groupIndex, {
                                                                                        viewerLinks,
                                                                                    });
                                                                                }}
                                                                            />
                                                                            <IconButton
                                                                                aria-label="Remove viewer link"
                                                                                size="sm"
                                                                                icon={<DeleteIcon />}
                                                                                onClick={() => {
                                                                                    const viewerLinks = [
                                                                                        ...(group.viewerLinks || []),
                                                                                    ];
                                                                                    viewerLinks.splice(viewerIndex, 1);
                                                                                    updateGroup(groupIndex, {
                                                                                        viewerLinks,
                                                                                    });
                                                                                }}
                                                                            />
                                                                        </HStack>
                                                                    )
                                                                )}
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    leftIcon={<AddIcon />}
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
                                                            </Box>
                                                        )}

                                                        {(group.videoPlaylist || []).length > 0 && (
                                                            <Box mt={4}>
                                                                <Text fontWeight="semibold" mb={2}>
                                                                    Video (MP4)
                                                                </Text>
                                                                <Text fontSize="xs" color="gray.600" mb={2}>
                                                                    Recommended format: MP4 (H.264) for best browser
                                                                    compatibility.
                                                                </Text>
                                                                {(group.videoPlaylist || []).map(
                                                                    (movie, movieIndex) => (
                                                                        <HStack key={movieIndex} mb={2} align="start">
                                                                            <Input
                                                                                value={movie.title || ''}
                                                                                placeholder="Title"
                                                                                onChange={(e) => {
                                                                                    const videoPlaylist = updateAt(
                                                                                        group.videoPlaylist || [],
                                                                                        movieIndex,
                                                                                        {
                                                                                            ...movie,
                                                                                            title: e.target.value,
                                                                                        }
                                                                                    );
                                                                                    updateGroup(groupIndex, {
                                                                                        videoPlaylist,
                                                                                    });
                                                                                }}
                                                                            />
                                                                            <Input
                                                                                value={movie.url || ''}
                                                                                placeholder="https://example.com/movie.mp4"
                                                                                onChange={(e) => {
                                                                                    const videoPlaylist = updateAt(
                                                                                        group.videoPlaylist || [],
                                                                                        movieIndex,
                                                                                        {
                                                                                            ...movie,
                                                                                            url: e.target.value,
                                                                                        }
                                                                                    );
                                                                                    updateGroup(groupIndex, {
                                                                                        videoPlaylist,
                                                                                    });
                                                                                }}
                                                                            />
                                                                            <IconButton
                                                                                aria-label="Remove movie"
                                                                                size="sm"
                                                                                icon={<DeleteIcon />}
                                                                                onClick={() => {
                                                                                    const videoPlaylist = [
                                                                                        ...(group.videoPlaylist || []),
                                                                                    ];
                                                                                    videoPlaylist.splice(movieIndex, 1);
                                                                                    updateGroup(groupIndex, {
                                                                                        videoPlaylist,
                                                                                    });
                                                                                }}
                                                                            />
                                                                        </HStack>
                                                                    )
                                                                )}
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    leftIcon={<AddIcon />}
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
                                                                <Text mt={1} fontSize="xs" color="gray.600">
                                                                    Movies play in order and loop. MP4 with H.264 has
                                                                    the broadest browser support.
                                                                </Text>
                                                            </Box>
                                                        )}

                                                        {(group.resources || []).length > 0 && (
                                                            <Box mt={4}>
                                                                <Text fontWeight="semibold" mb={2}>
                                                                    Link / Asset (Preprint, GitHub, etc)
                                                                </Text>
                                                                <Text fontSize="xs" color="gray.600" mb={2}>
                                                                    Examples: preprint DOI link, GitHub repository,
                                                                    methods notebook, or supplementary files.
                                                                </Text>
                                                                {(group.resources || []).map(
                                                                    (resource, resourceIndex) => (
                                                                        <HStack key={resourceIndex} mb={2}>
                                                                            <Input
                                                                                value={resource.label || ''}
                                                                                placeholder="Label"
                                                                                onChange={(e) => {
                                                                                    const resources = updateAt(
                                                                                        group.resources || [],
                                                                                        resourceIndex,
                                                                                        {
                                                                                            ...resource,
                                                                                            label: e.target.value,
                                                                                        } as IPublicationGroupResource
                                                                                    );
                                                                                    updateGroup(groupIndex, {
                                                                                        resources,
                                                                                    });
                                                                                }}
                                                                            />
                                                                            <Input
                                                                                value={resource.url || ''}
                                                                                placeholder="https://"
                                                                                onChange={(e) => {
                                                                                    const resources = updateAt(
                                                                                        group.resources || [],
                                                                                        resourceIndex,
                                                                                        {
                                                                                            ...resource,
                                                                                            url: e.target.value,
                                                                                        } as IPublicationGroupResource
                                                                                    );
                                                                                    updateGroup(groupIndex, {
                                                                                        resources,
                                                                                    });
                                                                                }}
                                                                            />
                                                                            <IconButton
                                                                                aria-label="Remove resource"
                                                                                size="sm"
                                                                                icon={<DeleteIcon />}
                                                                                onClick={() => {
                                                                                    const resources = [
                                                                                        ...(group.resources || []),
                                                                                    ];
                                                                                    resources.splice(resourceIndex, 1);
                                                                                    updateGroup(groupIndex, {
                                                                                        resources,
                                                                                    });
                                                                                }}
                                                                            />
                                                                        </HStack>
                                                                    )
                                                                )}
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    leftIcon={<AddIcon />}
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
                                                            </Box>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </Box>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </Box>
            )}
            {groupIndexPendingDeletion !== null && (
                <ConfirmationDialog
                    title={`Delete ${groupPendingDeletion?.name || 'this group'}?`}
                    isOpen
                    modalContent="This removes the group and its publication settings. The deletion is not permanent until you save group changes."
                    okButtonText="Delete group"
                    onClose={handleDeleteGroup}
                />
            )}
        </VStack>
    );
}

export default Pub2FieldsEditor;
