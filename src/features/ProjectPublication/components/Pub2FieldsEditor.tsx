import { AddIcon, DeleteIcon } from '@chakra-ui/icons';
import {
    Alert,
    AlertIcon,
    Box,
    Button,
    FormControl,
    FormErrorMessage,
    FormLabel,
    Grid,
    GridItem,
    HStack,
    IconButton,
    Input,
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
    IPublicationGroupViewerLink,
    IPublicationGroupVisualization,
} from '@models/Publication.model';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { resolveBannerImageUrl } from '@/utils/bannerImage';
import useIsBrainlifeAdmin from '@/hooks/useIsBrainlifeAdmin';
import { useMemo, useState } from 'react';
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
}

const HERO_GRADIENTS = [
    { key: 'ocean', label: 'Ocean' },
    { key: 'crimson', label: 'Crimson' },
    { key: 'twilight', label: 'Twilight' },
    { key: 'forest', label: 'Forest' },
    { key: 'slate', label: 'Slate' },
];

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
        usageNotes: '',
        visualizations: [],
        viewerLinks: [],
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
    const groups = (publication.groups || []).map((group) => ({
        ...emptyGroup(),
        ...group,
        affiliations: group.affiliations || [],
        authors: (group.authors || []).map((author) =>
            typeof author === 'string' ? { name: author, aff: [] } : { name: author.name || '', aff: author.aff || [] }
        ),
        resources: group.resources || [],
        subjects: (group.subjects || []).map((subject) => ({
            ...subject,
            paths: normalizePathEntries((subject.paths || []) as unknown[]),
        })),
        selectedPaths: normalizePathEntries((group.selectedPaths || []) as unknown[]),
        usageNotes: group.usageNotes || '',
        viewerLinks: group.viewerLinks || [],
        visualizations: group.visualizations || [],
        interactiveVisualizations: group.interactiveVisualizations || [],
    }));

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
}: Pub2FieldsEditorProps) {
    const pub = normalizePublication(publication);
    const isBrainlifeAdmin = useIsBrainlifeAdmin();
    const [activeSubjectTabs, setActiveSubjectTabs] = useState<Record<number, number>>({});

    const groupCount = pub.groups?.length || 0;
    const groupIndices = useMemo(() => Array.from({ length: groupCount }, (_, index) => index), [groupCount]);

    const updatePublication = (patch: Partial<IPublication>) => {
        onPublicationChange({ ...pub, ...patch });
    };

    const updateGroup = (index: number, patch: Partial<IPublicationGroup>) => {
        const groups = [...(pub.groups || [])];
        groups[index] = { ...groups[index], ...patch };
        updatePublication({ groups });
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
                    <HStack justify="space-between" mb={4}>
                        <Text fontWeight="semibold" color="primary.400" className="pub2-subsection-title">
                            Groups
                        </Text>
                        <Button
                            size="sm"
                            leftIcon={<AddIcon />}
                            onClick={() => updatePublication({ groups: [...(pub.groups || []), emptyGroup()] })}
                        >
                            Add Group
                        </Button>
                    </HStack>

                    {(pub.groups || []).length === 0 && (
                        <Alert status="info" borderRadius="md">
                            <AlertIcon />
                            Add groups to match the pub2 tabbed layout.
                        </Alert>
                    )}

                    {groupIndices.map((groupIndex) => {
                        const group = pub.groups?.[groupIndex] || emptyGroup();
                        const activeSubjectTab = Math.min(
                            activeSubjectTabs[groupIndex] || 0,
                            Math.max((group.subjects || []).length - 1, 0)
                        );
                        const activeSubject = group.subjects?.[activeSubjectTab];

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
                                    <div>
                                        <div className="pub2-group-badge">Group {groupIndex + 1}</div>
                                        <div className="pub2-group-title">{group.name || 'Untitled group'}</div>
                                    </div>
                                    <div className="pub2-group-actions">
                                        <button
                                            type="button"
                                            className="pub2-icon-btn"
                                            onClick={() =>
                                                updatePublication({
                                                    groups: moveItem(pub.groups || [], groupIndex, -1),
                                                })
                                            }
                                            disabled={groupIndex === 0}
                                            title="Move group up"
                                        >
                                            <ChevronUp size={14} />
                                        </button>
                                        <button
                                            type="button"
                                            className="pub2-icon-btn"
                                            onClick={() =>
                                                updatePublication({ groups: moveItem(pub.groups || [], groupIndex, 1) })
                                            }
                                            disabled={groupIndex === (pub.groups || []).length - 1}
                                            title="Move group down"
                                        >
                                            <ChevronDown size={14} />
                                        </button>
                                        <IconButton
                                            aria-label="Remove group"
                                            size="sm"
                                            icon={<DeleteIcon />}
                                            colorScheme="red"
                                            onClick={() => {
                                                const groups = [...(pub.groups || [])];
                                                groups.splice(groupIndex, 1);
                                                updatePublication({ groups });
                                            }}
                                        />
                                    </div>
                                </div>

                                <Grid templateColumns="repeat(6, minmax(0, 1fr))" gap={3}>
                                    <GridItem colSpan={{ base: 6, md: 2 }}>
                                        <FormControl>
                                            <FormLabel>Group Name</FormLabel>
                                            <Input
                                                value={group.name || ''}
                                                onChange={(e) => updateGroup(groupIndex, { name: e.target.value })}
                                                placeholder="PS-OCT"
                                            />
                                        </FormControl>
                                    </GridItem>
                                    <GridItem colSpan={{ base: 6, md: 4 }}>
                                        {isBrainlifeAdmin ? (
                                            <Box className="s3-admin-fields">
                                                <div className="s3-admin-fields-label">Brainlife admin only</div>
                                                <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap={3}>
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
                                                A brainlife admin must configure the S3 bucket and prefix for this
                                                group.
                                                {(group.s3bucket || group.s3prefix) && (
                                                    <Box mt={2} fontSize="sm" color="gray.700">
                                                        <strong>{group.s3bucket || '—'}</strong>
                                                        {group.s3prefix ? ` / ${group.s3prefix}` : ''}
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
                                                onChange={(e) => updateGroup(groupIndex, { desc: e.target.value })}
                                            />
                                        </FormControl>
                                    </GridItem>
                                    <GridItem colSpan={6}>
                                        <FormControl>
                                            <FormLabel>Detail / README</FormLabel>
                                            <Textarea
                                                rows={5}
                                                value={group.readme || ''}
                                                onChange={(e) => updateGroup(groupIndex, { readme: e.target.value })}
                                            />
                                        </FormControl>
                                    </GridItem>
                                </Grid>

                                <Box mt={4}>
                                    <Text fontWeight="semibold" mb={2}>
                                        Affiliations
                                    </Text>
                                    <div className="pub2-affiliation-help">
                                        Affiliation numbers map directly to the numbered author buttons below.
                                    </div>
                                    <div className="pub2-affiliation-list">
                                        {(group.affiliations || []).map((affiliation, affiliationIndex) => (
                                            <div key={affiliationIndex} className="pub2-affiliation-row">
                                                <span className="pub2-affiliation-index">{affiliationIndex + 1}</span>
                                                <Input
                                                    value={affiliation}
                                                    onChange={(e) => {
                                                        const affiliations = updateAt(
                                                            group.affiliations || [],
                                                            affiliationIndex,
                                                            e.target.value
                                                        );
                                                        updateGroup(groupIndex, { affiliations });
                                                    }}
                                                />
                                                <IconButton
                                                    aria-label="Remove affiliation"
                                                    size="sm"
                                                    icon={<DeleteIcon />}
                                                    onClick={() => {
                                                        const affiliations = [...(group.affiliations || [])];
                                                        affiliations.splice(affiliationIndex, 1);
                                                        const authors = (group.authors || []).map((author) => {
                                                            const normalized: IPublicationGroupAuthor =
                                                                typeof author === 'string'
                                                                    ? { name: author, aff: [] }
                                                                    : author;
                                                            return {
                                                                ...normalized,
                                                                aff: (normalized.aff || [])
                                                                    .filter((idx) => idx !== affiliationIndex)
                                                                    .map((idx) =>
                                                                        idx > affiliationIndex ? idx - 1 : idx
                                                                    ),
                                                            };
                                                        });
                                                        updateGroup(groupIndex, { affiliations, authors });
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        leftIcon={<AddIcon />}
                                        onClick={() =>
                                            updateGroup(groupIndex, {
                                                affiliations: [...(group.affiliations || []), ''],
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
                                        Click numbered badges to assign affiliations for each author.
                                    </div>
                                    {(group.authors || []).map((author, authorIndex) => {
                                        const normalized: IPublicationGroupAuthor =
                                            typeof author === 'string' ? { name: author, aff: [] } : author;
                                        return (
                                            <Box
                                                key={authorIndex}
                                                borderWidth="1px"
                                                borderRadius="md"
                                                p={3}
                                                mb={2}
                                                className="pub2-author-card"
                                            >
                                                <div className="pub2-author-row-top">
                                                    <div className="pub2-author-move-buttons">
                                                        <button
                                                            type="button"
                                                            className="pub2-icon-btn"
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
                                                            onClick={() =>
                                                                updateGroup(groupIndex, {
                                                                    authors: moveItem(
                                                                        group.authors || [],
                                                                        authorIndex,
                                                                        1
                                                                    ),
                                                                })
                                                            }
                                                            disabled={authorIndex === (group.authors || []).length - 1}
                                                        >
                                                            <ChevronDown size={14} />
                                                        </button>
                                                    </div>
                                                    <Input
                                                        value={normalized.name || ''}
                                                        placeholder="Author name"
                                                        onChange={(e) => {
                                                            const authors = updateAt(group.authors || [], authorIndex, {
                                                                ...normalized,
                                                                name: e.target.value,
                                                            });
                                                            updateGroup(groupIndex, { authors });
                                                        }}
                                                    />
                                                    <IconButton
                                                        aria-label="Remove author"
                                                        size="sm"
                                                        icon={<DeleteIcon />}
                                                        onClick={() => {
                                                            const authors = [...(group.authors || [])];
                                                            authors.splice(authorIndex, 1);
                                                            updateGroup(groupIndex, { authors });
                                                        }}
                                                    />
                                                </div>
                                                <div className="pub2-aff-toggle-row">
                                                    {(group.affiliations || []).map((_, affIndex) => {
                                                        const selected = (normalized.aff || []).includes(affIndex);
                                                        return (
                                                            <button
                                                                key={affIndex}
                                                                type="button"
                                                                className={`pub2-aff-badge${selected ? ' is-active' : ''}`}
                                                                onClick={() => {
                                                                    const set = new Set(normalized.aff || []);
                                                                    if (set.has(affIndex)) set.delete(affIndex);
                                                                    else set.add(affIndex);
                                                                    const authors = updateAt(
                                                                        group.authors || [],
                                                                        authorIndex,
                                                                        {
                                                                            ...normalized,
                                                                            aff: Array.from(set).sort((a, b) => a - b),
                                                                        }
                                                                    );
                                                                    updateGroup(groupIndex, { authors });
                                                                }}
                                                            >
                                                                {affIndex + 1}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </Box>
                                        );
                                    })}
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        leftIcon={<AddIcon />}
                                        onClick={() =>
                                            updateGroup(groupIndex, {
                                                authors: [
                                                    ...(group.authors || []),
                                                    { name: '', aff: [] } as IPublicationGroupAuthor,
                                                ],
                                            })
                                        }
                                    >
                                        Add Author
                                    </Button>
                                </Box>

                                <Box mt={4}>
                                    <Text fontWeight="semibold" mb={2}>
                                        Dataset
                                    </Text>
                                    {(group.subjects || []).length > 0 ? (
                                        <div className="pub2-subjects-wrap">
                                            <div className="pub2-subject-tabs">
                                                {(group.subjects || []).map((subject, subjectIndex) => (
                                                    <button
                                                        key={`${subject.label || 'subject'}-${subjectIndex}`}
                                                        type="button"
                                                        className={`pub2-subject-tab${activeSubjectTab === subjectIndex ? ' is-active' : ''}`}
                                                        onClick={() =>
                                                            setActiveSubjectTabs((prev) => ({
                                                                ...prev,
                                                                [groupIndex]: subjectIndex,
                                                            }))
                                                        }
                                                    >
                                                        <span>{subject.label || `Subject ${subjectIndex + 1}`}</span>
                                                        {!!subject.paths?.length && (
                                                            <span className="pub2-subject-count">
                                                                {subject.paths.length}
                                                            </span>
                                                        )}
                                                    </button>
                                                ))}
                                                <button
                                                    type="button"
                                                    className="pub2-subject-add"
                                                    onClick={() => {
                                                        const subjects = [
                                                            ...(group.subjects || []),
                                                            { label: '', paths: [] } as IPublicationGroupSubject,
                                                        ];
                                                        updateGroup(groupIndex, { subjects });
                                                        setActiveSubjectTabs((prev) => ({
                                                            ...prev,
                                                            [groupIndex]: subjects.length - 1,
                                                        }));
                                                    }}
                                                >
                                                    Add Subject
                                                </button>
                                            </div>

                                            {activeSubject && (
                                                <div className="pub2-subject-pane">
                                                    <div className="pub2-subject-pane-header">
                                                        <Input
                                                            value={activeSubject.label || ''}
                                                            placeholder="Subject label"
                                                            onChange={(e) => {
                                                                const subjects = updateAt(
                                                                    group.subjects || [],
                                                                    activeSubjectTab,
                                                                    {
                                                                        ...activeSubject,
                                                                        label: e.target.value,
                                                                    }
                                                                );
                                                                updateGroup(groupIndex, { subjects });
                                                            }}
                                                        />
                                                        <IconButton
                                                            aria-label="Remove subject"
                                                            size="sm"
                                                            icon={<DeleteIcon />}
                                                            onClick={() => {
                                                                const subjects = [...(group.subjects || [])];
                                                                subjects.splice(activeSubjectTab, 1);
                                                                updateGroup(groupIndex, { subjects });
                                                                setActiveSubjectTabs((prev) => ({
                                                                    ...prev,
                                                                    [groupIndex]: Math.max(0, activeSubjectTab - 1),
                                                                }));
                                                            }}
                                                        />
                                                    </div>
                                                    {!!group.s3bucket && !!group.s3prefix ? (
                                                        <PublicS3PathBrowser
                                                            bucketName={group.s3bucket || 'apex-connects'}
                                                            rootPrefix={group.s3prefix || ''}
                                                            selectedPaths={activeSubject.paths || []}
                                                            onChange={(paths) => {
                                                                const subjects = updateAt(
                                                                    group.subjects || [],
                                                                    activeSubjectTab,
                                                                    {
                                                                        ...activeSubject,
                                                                        paths,
                                                                    }
                                                                );
                                                                updateGroup(groupIndex, { subjects });
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="pub2-dataset-placeholder">
                                                            Set the S3 bucket and prefix to browse public files for this
                                                            subject.
                                                        </div>
                                                    )}
                                                    <Textarea
                                                        mt={3}
                                                        rows={4}
                                                        placeholder="One path per line"
                                                        value={(activeSubject.paths || []).join('\n')}
                                                        onChange={(e) => {
                                                            const subjects = updateAt(
                                                                group.subjects || [],
                                                                activeSubjectTab,
                                                                {
                                                                    ...activeSubject,
                                                                    paths: parseLines(e.target.value),
                                                                }
                                                            );
                                                            updateGroup(groupIndex, { subjects });
                                                        }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <>
                                            <Button
                                                mb={3}
                                                size="sm"
                                                variant="outline"
                                                leftIcon={<AddIcon />}
                                                onClick={() => {
                                                    const subjects = [
                                                        ...(group.subjects || []),
                                                        { label: '', paths: [] } as IPublicationGroupSubject,
                                                    ];
                                                    updateGroup(groupIndex, { subjects });
                                                    setActiveSubjectTabs((prev) => ({ ...prev, [groupIndex]: 0 }));
                                                }}
                                            >
                                                Add Subject
                                            </Button>
                                            {!!group.s3bucket && !!group.s3prefix ? (
                                                <PublicS3PathBrowser
                                                    bucketName={group.s3bucket || 'apex-connects'}
                                                    rootPrefix={group.s3prefix || ''}
                                                    selectedPaths={group.selectedPaths || []}
                                                    onChange={(paths) =>
                                                        updateGroup(groupIndex, { selectedPaths: paths })
                                                    }
                                                />
                                            ) : (
                                                <div className="pub2-dataset-placeholder">
                                                    Set the S3 bucket and prefix to browse public files for this group.
                                                </div>
                                            )}
                                            <Textarea
                                                mt={3}
                                                rows={4}
                                                placeholder="One path per line"
                                                value={(group.selectedPaths || []).join('\n')}
                                                onChange={(e) =>
                                                    updateGroup(groupIndex, {
                                                        selectedPaths: parseLines(e.target.value),
                                                    })
                                                }
                                            />
                                        </>
                                    )}
                                </Box>

                                <Box mt={4}>
                                    <Text fontWeight="semibold" mb={2}>
                                        How to Use the Data
                                    </Text>
                                    <Textarea
                                        rows={4}
                                        placeholder="Describe how to work with this dataset."
                                        value={group.usageNotes || ''}
                                        onChange={(e) => updateGroup(groupIndex, { usageNotes: e.target.value })}
                                    />
                                </Box>

                                <Box mt={4}>
                                    <Text fontWeight="semibold" mb={2}>
                                        Visualizations
                                    </Text>
                                    {(group.visualizations || []).map((visualization, visualizationIndex) => (
                                        <HStack key={visualizationIndex} mb={2} align="stretch">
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
                                                    updateGroup(groupIndex, { visualizations });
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
                                                    updateGroup(groupIndex, { visualizations });
                                                }}
                                            />
                                            <IconButton
                                                aria-label="Remove visualization"
                                                size="sm"
                                                icon={<DeleteIcon />}
                                                onClick={() => {
                                                    const visualizations = [...(group.visualizations || [])];
                                                    visualizations.splice(visualizationIndex, 1);
                                                    updateGroup(groupIndex, { visualizations });
                                                }}
                                            />
                                        </HStack>
                                    ))}
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        leftIcon={<AddIcon />}
                                        onClick={() =>
                                            updateGroup(groupIndex, {
                                                visualizations: [
                                                    ...(group.visualizations || []),
                                                    { url: '', caption: '' } as IPublicationGroupVisualization,
                                                ],
                                            })
                                        }
                                    >
                                        Add Visualization
                                    </Button>
                                </Box>

                                <Box mt={4}>
                                    <Text fontWeight="semibold" mb={2}>
                                        Interactive Viewers
                                    </Text>
                                    {(group.interactiveVisualizations || []).map(
                                        (visualization, visualizationIndex) => (
                                            <Box
                                                key={visualizationIndex}
                                                borderWidth="1px"
                                                borderRadius="md"
                                                p={3}
                                                mb={2}
                                            >
                                                <Grid templateColumns="repeat(6, minmax(0, 1fr))" gap={2}>
                                                    <GridItem colSpan={{ base: 6, md: 2 }}>
                                                        <Input
                                                            value={visualization.viewer || ''}
                                                            placeholder="Viewer"
                                                            onChange={(e) => {
                                                                const interactiveVisualizations = updateAt(
                                                                    group.interactiveVisualizations || [],
                                                                    visualizationIndex,
                                                                    {
                                                                        ...visualization,
                                                                        viewer: e.target.value,
                                                                    } as IPublicationGroupInteractiveVisualization
                                                                );
                                                                updateGroup(groupIndex, { interactiveVisualizations });
                                                            }}
                                                        />
                                                    </GridItem>
                                                    <GridItem colSpan={{ base: 6, md: 2 }}>
                                                        <Input
                                                            value={visualization.datatype || ''}
                                                            placeholder="Datatype"
                                                            onChange={(e) => {
                                                                const interactiveVisualizations = updateAt(
                                                                    group.interactiveVisualizations || [],
                                                                    visualizationIndex,
                                                                    {
                                                                        ...visualization,
                                                                        datatype: e.target.value,
                                                                    } as IPublicationGroupInteractiveVisualization
                                                                );
                                                                updateGroup(groupIndex, { interactiveVisualizations });
                                                            }}
                                                        />
                                                    </GridItem>
                                                    <GridItem colSpan={{ base: 6, md: 2 }}>
                                                        <Input
                                                            value={visualization.thumbnail || ''}
                                                            placeholder="Thumbnail URL"
                                                            onChange={(e) => {
                                                                const interactiveVisualizations = updateAt(
                                                                    group.interactiveVisualizations || [],
                                                                    visualizationIndex,
                                                                    {
                                                                        ...visualization,
                                                                        thumbnail: e.target.value,
                                                                    } as IPublicationGroupInteractiveVisualization
                                                                );
                                                                updateGroup(groupIndex, { interactiveVisualizations });
                                                            }}
                                                        />
                                                    </GridItem>
                                                    <GridItem colSpan={5}>
                                                        <Input
                                                            value={visualization.caption || ''}
                                                            placeholder="Caption"
                                                            onChange={(e) => {
                                                                const interactiveVisualizations = updateAt(
                                                                    group.interactiveVisualizations || [],
                                                                    visualizationIndex,
                                                                    {
                                                                        ...visualization,
                                                                        caption: e.target.value,
                                                                    } as IPublicationGroupInteractiveVisualization
                                                                );
                                                                updateGroup(groupIndex, { interactiveVisualizations });
                                                            }}
                                                        />
                                                    </GridItem>
                                                    <GridItem colSpan={1}>
                                                        <IconButton
                                                            aria-label="Remove interactive viewer"
                                                            size="sm"
                                                            icon={<DeleteIcon />}
                                                            onClick={() => {
                                                                const interactiveVisualizations = [
                                                                    ...(group.interactiveVisualizations || []),
                                                                ];
                                                                interactiveVisualizations.splice(visualizationIndex, 1);
                                                                updateGroup(groupIndex, { interactiveVisualizations });
                                                            }}
                                                        />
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
                                            updateGroup(groupIndex, {
                                                interactiveVisualizations: [
                                                    ...(group.interactiveVisualizations || []),
                                                    {
                                                        viewer: '',
                                                        datatype: '',
                                                        caption: '',
                                                        thumbnail: '',
                                                        autoload: true,
                                                    } as IPublicationGroupInteractiveVisualization,
                                                ],
                                            })
                                        }
                                    >
                                        Add Interactive Viewer
                                    </Button>
                                </Box>

                                <Box mt={4}>
                                    <Text fontWeight="semibold" mb={2}>
                                        Viewer Links
                                    </Text>
                                    {(group.viewerLinks || []).map((viewerLink, viewerIndex) => (
                                        <HStack key={viewerIndex} mb={2}>
                                            <Input
                                                value={viewerLink.title || ''}
                                                placeholder="Tab title"
                                                onChange={(e) => {
                                                    const viewerLinks = updateAt(group.viewerLinks || [], viewerIndex, {
                                                        ...viewerLink,
                                                        title: e.target.value,
                                                    });
                                                    updateGroup(groupIndex, { viewerLinks });
                                                }}
                                            />
                                            <Input
                                                value={viewerLink.url || ''}
                                                placeholder="https://"
                                                onChange={(e) => {
                                                    const viewerLinks = updateAt(group.viewerLinks || [], viewerIndex, {
                                                        ...viewerLink,
                                                        url: e.target.value,
                                                    });
                                                    updateGroup(groupIndex, { viewerLinks });
                                                }}
                                            />
                                            <IconButton
                                                aria-label="Remove viewer link"
                                                size="sm"
                                                icon={<DeleteIcon />}
                                                onClick={() => {
                                                    const viewerLinks = [...(group.viewerLinks || [])];
                                                    viewerLinks.splice(viewerIndex, 1);
                                                    updateGroup(groupIndex, { viewerLinks });
                                                }}
                                            />
                                        </HStack>
                                    ))}
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        leftIcon={<AddIcon />}
                                        onClick={() =>
                                            updateGroup(groupIndex, {
                                                viewerLinks: [
                                                    ...(group.viewerLinks || []),
                                                    { title: '', url: '' } as IPublicationGroupViewerLink,
                                                ],
                                            })
                                        }
                                    >
                                        Add Viewer Link
                                    </Button>
                                </Box>

                                <Box mt={4}>
                                    <Text fontWeight="semibold" mb={2}>
                                        Assets
                                    </Text>
                                    {(group.resources || []).map((resource, resourceIndex) => (
                                        <HStack key={resourceIndex} mb={2}>
                                            <Input
                                                value={resource.label || ''}
                                                placeholder="Label"
                                                onChange={(e) => {
                                                    const resources = updateAt(group.resources || [], resourceIndex, {
                                                        ...resource,
                                                        label: e.target.value,
                                                    } as IPublicationGroupResource);
                                                    updateGroup(groupIndex, { resources });
                                                }}
                                            />
                                            <Input
                                                value={resource.url || ''}
                                                placeholder="https://"
                                                onChange={(e) => {
                                                    const resources = updateAt(group.resources || [], resourceIndex, {
                                                        ...resource,
                                                        url: e.target.value,
                                                    } as IPublicationGroupResource);
                                                    updateGroup(groupIndex, { resources });
                                                }}
                                            />
                                            <IconButton
                                                aria-label="Remove resource"
                                                size="sm"
                                                icon={<DeleteIcon />}
                                                onClick={() => {
                                                    const resources = [...(group.resources || [])];
                                                    resources.splice(resourceIndex, 1);
                                                    updateGroup(groupIndex, { resources });
                                                }}
                                            />
                                        </HStack>
                                    ))}
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        leftIcon={<AddIcon />}
                                        onClick={() =>
                                            updateGroup(groupIndex, {
                                                resources: [
                                                    ...(group.resources || []),
                                                    { label: '', url: '' } as IPublicationGroupResource,
                                                ],
                                            })
                                        }
                                    >
                                        Add Asset
                                    </Button>
                                </Box>
                            </Box>
                        );
                    })}
                </Box>
            )}
        </VStack>
    );
}

export default Pub2FieldsEditor;
