import { getPublicationDetailsFieldErrors } from '@/features/PublicationSettings/publicationDetails.helpers';
import { getPublicationReleaseNameError } from '@/features/PublicationSettings/publicationReleases.helpers';
import useUpdatePublicationById from '@/domains/publication/useUpdatePublicationById';
import { IPublication, IPublicationDetail } from '@/domains/publication/Publication.model';
import { AxiosError } from 'axios';
import { useSnackbar } from 'notistack';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export type PublicationEditorSection = 'details' | 'appearance' | 'groups' | 'releases';

type S3SelectedPath = {
    key: string;
    name: string;
    size: number;
    isFolder: boolean;
};

export type PublicationEditApi = {
    draft: IPublicationDetail;
    updatePublication: (publication: IPublicationDetail) => void;
    slugError: string | null;
    clearSlugError: () => void;
    detailsSaveIsBlocked: boolean;
    handleCancel: () => void;
    handleSubmit: () => void;
    isSubmitting: boolean;
    isDirty: boolean;
};

function toSelectedPathObject(path: unknown): S3SelectedPath | null {
    if (typeof path === 'string') {
        const key = path.trim();
        if (!key) return null;
        const cleaned = key.endsWith('/') ? key.slice(0, -1) : key;
        const name = cleaned.split('/').filter(Boolean).pop() || cleaned;
        return {
            key,
            name,
            size: 0,
            isFolder: key.endsWith('/'),
        };
    }

    if (!path || typeof path !== 'object') return null;

    const candidate = path as {
        key?: unknown;
        name?: unknown;
        size?: unknown;
        isFolder?: unknown;
    };

    if (typeof candidate.key !== 'string' || !candidate.key.trim()) return null;

    const cleaned = candidate.key.endsWith('/') ? candidate.key.slice(0, -1) : candidate.key;
    const fallbackName = cleaned.split('/').filter(Boolean).pop() || cleaned;

    return {
        key: candidate.key,
        name: typeof candidate.name === 'string' && candidate.name ? candidate.name : fallbackName,
        size: typeof candidate.size === 'number' ? candidate.size : 0,
        isFolder: typeof candidate.isFolder === 'boolean' ? candidate.isFolder : candidate.key.endsWith('/'),
    };
}

function normalizeSelectedPaths(paths: unknown[]): S3SelectedPath[] {
    return paths.map(toSelectedPathObject).filter((path): path is S3SelectedPath => !!path);
}

function usePublicationEdit(
    publication: IPublicationDetail | null | undefined,
    activeSection: PublicationEditorSection
): PublicationEditApi | null {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: updatePublicationById, isPending: isSubmitting } = useUpdatePublicationById();
    const [draft, setDraft] = useState<IPublicationDetail | null>(null);
    const [isDirty, setIsDirty] = useState(false);
    const [slugError, setSlugError] = useState<string | null>(null);
    const publicationPath = `/publications/${encodeURIComponent(publication?.slug || publication?._id || '')}`;

    useEffect(() => {
        if (!publication) {
            setDraft(null);
            setIsDirty(false);
            setSlugError(null);
            return;
        }
        setDraft(publication);
        setIsDirty(false);
        setSlugError(null);
        // Reset only when the saved publication changes, not on every refetch of the same version.
        // eslint-disable-next-line react-hooks/exhaustive-deps -- depending on `publication` itself would discard the user's unsaved draft on every refetch
    }, [publication?._id, publication?.__v]);

    useEffect(() => {
        if (!isDirty) return;
        const preventUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', preventUnload);
        return () => window.removeEventListener('beforeunload', preventUnload);
    }, [isDirty]);

    const updatePublication = useCallback((nextPublication: IPublicationDetail) => {
        setDraft(nextPublication);
        setIsDirty(true);
    }, []);

    const clearSlugError = useCallback(() => {
        setSlugError(null);
    }, []);

    const handleCancel = useCallback(() => {
        navigate(publicationPath);
    }, [navigate, publicationPath]);

    const handleSubmit = useCallback(() => {
        const publicationRecordId = publication?._id;
        if (!publicationRecordId || !draft) return;

        let changes: Partial<IPublication> | null = null;
        let successMessage = 'Changes saved';

        if (activeSection === 'details') {
            const name = (draft.name || '').trim();
            const desc = (draft.desc || '').trim();
            const authors = (draft.authors ?? []).flatMap((author) => (author.sub == null ? [] : [String(author.sub)]));
            const contributors = (draft.contributors ?? []).flatMap((contributor) =>
                contributor.sub == null ? [] : [String(contributor.sub)]
            );
            if (!name || !desc || authors.length === 0) return;
            successMessage = 'Details saved';
            changes = {
                _id: publicationRecordId,
                name,
                desc,
                tags: draft.tags || [],
                ontologyTopics: draft.ontologyTopics || [],
                authors,
                contributors,
                readme: draft.readme || '',
                license: draft.license || '',
                fundings: draft.fundings || [],
            };
        } else if (activeSection === 'appearance') {
            successMessage = 'Appearance saved';
            changes = {
                _id: publicationRecordId,
                slug: draft.slug || '',
                bannerImage: draft.bannerImage || '',
                heroGradient: draft.heroGradient || 'ocean',
            };
        } else if (activeSection === 'groups') {
            successMessage = 'Group changes saved';
            changes = {
                _id: publicationRecordId,
                groups: (draft.groups || []).map((group) => ({
                    ...group,
                    selectedPaths: normalizeSelectedPaths((group.selectedPaths || []) as unknown[]),
                    subjects: (group.subjects || []).map((subject) => ({
                        ...subject,
                        paths: normalizeSelectedPaths((subject.paths || []) as unknown[]),
                    })),
                })) as unknown as IPublication['groups'],
            };
        } else if (activeSection === 'releases') {
            const releases = draft.releases || [];
            if (releases.some((_, index) => getPublicationReleaseNameError(releases, index))) return;
            successMessage = 'Releases saved';
            changes = {
                _id: publicationRecordId,
                releases,
            };
        }

        if (!changes) return;

        updatePublicationById(changes, {
            onSuccess: () => {
                setSlugError(null);
                setIsDirty(false);
                enqueueSnackbar({
                    variant: 'success',
                    message: successMessage,
                });
            },
            onError: (error) => {
                const err = error as AxiosError<{ message?: string }>;
                if (err.response?.status === 409) {
                    setSlugError(err.response.data?.message || 'That custom URL is already taken.');
                }
                enqueueSnackbar({
                    variant: 'error',
                    message: err.response?.data?.message || 'Failed to save',
                });
            },
        });
    }, [activeSection, draft, enqueueSnackbar, publication?._id, updatePublicationById]);

    if (!draft) return null;

    const detailsFieldErrors = activeSection === 'details' ? getPublicationDetailsFieldErrors(draft) : null;
    const releases = draft.releases || [];
    const releaseNamesBlockSave =
        activeSection === 'releases' &&
        releases.some((_, index) => Boolean(getPublicationReleaseNameError(releases, index)));
    const detailsSaveIsBlocked = Boolean(
        detailsFieldErrors?.title ||
            detailsFieldErrors?.subtitle ||
            detailsFieldErrors?.authors ||
            releaseNamesBlockSave
    );

    return {
        draft,
        updatePublication,
        slugError,
        clearSlugError,
        detailsSaveIsBlocked,
        handleCancel,
        handleSubmit,
        isSubmitting,
        isDirty,
    };
}

export default usePublicationEdit;
