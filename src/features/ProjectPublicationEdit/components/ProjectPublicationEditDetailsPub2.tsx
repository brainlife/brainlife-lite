import { Box, Button, useToast } from '@chakra-ui/react';
import Pub2FieldsEditor from '@features/ProjectPublication/components/Pub2FieldsEditor';
import { publicationQueries } from '@/hooks/publicationQueries';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';
import { IPublication } from '@models/Publication.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

interface Props {
    /**
     * Which subset of pub2 fields to render. The save button is only shown
     * for the 'groups' / undefined variants since saving covers all fields
     * regardless of which section the user edited.
     */
    section?: 'hero' | 'groups';
}

type S3SelectedPath = {
    key: string;
    name: string;
    size: number;
    isFolder: boolean;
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

function ProjectPublicationEditDetailsPub2({ section }: Props = {}) {
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useQuery(publicationQueries.detail(publicationId));
    const { mutate, isPending } = useUpdatePublicationById();
    const toast = useToast();

    const [slugError, setSlugError] = useState<string | null>(null);
    const [publication, setPublication] = useState<IPublication>({});

    useEffect(() => {
        if (!data) return;
        setPublication(data);
        setSlugError(null);
    }, [data]);

    const handleSave = () => {
        const publicationRecordId = data?._id || publicationId;
        if (!publicationRecordId) return;

        const normalizedGroups = (publication.groups || []).map((group) => ({
            ...group,
            selectedPaths: normalizeSelectedPaths((group.selectedPaths || []) as unknown[]),
            subjects: (group.subjects || []).map((subject) => ({
                ...subject,
                paths: normalizeSelectedPaths((subject.paths || []) as unknown[]),
            })),
        }));

        const brandingChanges: Partial<IPublication> = {
            _id: publicationRecordId,
            slug: publication.slug || '',
            bannerImage: publication.bannerImage || '',
            heroGradient: publication.heroGradient || 'ocean',
        };
        const groupChanges: Partial<IPublication> = {
            _id: publicationRecordId,
            groups: normalizedGroups as unknown as IPublication['groups'],
        };
        const changes =
            section === 'hero'
                ? brandingChanges
                : section === 'groups'
                  ? groupChanges
                  : { ...brandingChanges, ...groupChanges };

        mutate(changes, {
            onSuccess: () => {
                setSlugError(null);
                toast({
                    title: 'Saved',
                    status: 'success',
                    position: 'top-right',
                    isClosable: true,
                });
            },
            onError: (error) => {
                const err = error as AxiosError<{ message?: string }>;
                if (err.response?.status === 409) {
                    setSlugError(err.response.data?.message || 'That custom URL is already taken.');
                }
                toast({
                    title: 'Failed to save',
                    description: err.response?.data?.message,
                    status: 'error',
                    position: 'top-right',
                    isClosable: true,
                });
            },
        });
    };

    const saveLabel =
        section === 'hero' ? 'Save branding' : section === 'groups' ? 'Save groups & data' : 'Save changes';

    return (
        <Box>
            <Pub2FieldsEditor
                publication={publication}
                onPublicationChange={setPublication}
                slugError={slugError}
                onClearSlugError={() => setSlugError(null)}
                section={section}
            />
            <Box mt={4} display="flex" justifyContent="flex-end">
                <Button colorScheme="primary" onClick={handleSave} isLoading={isPending}>
                    {saveLabel}
                </Button>
            </Box>
        </Box>
    );
}

export default ProjectPublicationEditDetailsPub2;
