import BaseModal from '@/components/Layout/BaseModal';
import UsersSelector from '@/components/selectors/UsersSelector';
import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/domains/project/projectQueries';
import { publicationQueries } from '@/domains/publication/publicationQueries';
import { IBrainlifeLiteProfile, userQueries } from '@/domains/user/userQueries';
import useCreatePublication from '@/domains/publication/useCreatePublication';
import { IProject } from '@/domains/project/Project.model';
import { Autocomplete, Box, Button, TextField } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function NewPublicationModal({
    isOpen,
    onClose,
    projectId,
}: {
    isOpen: boolean;
    onClose: () => void;
    projectId?: string;
}) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [project, setProject] = useState<IProject | null>(null);
    const [authors, setAuthors] = useState<IBrainlifeLiteProfile[]>([]);
    const [titleTouched, setTitleTouched] = useState(false);
    const [descriptionTouched, setDescriptionTouched] = useState(false);
    const [projectTouched, setProjectTouched] = useState(false);
    const [authorsTouched, setAuthorsTouched] = useState(false);

    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString();
    const { mutate: createPublication, isPending } = useCreatePublication();
    const { data, isLoading: isLoadingProjects } = useQuery({
        ...projectQueries.list.userProjects(userId),
        enabled: isOpen && !!userId && !projectId,
    });
    const { data: currentUser } = useQuery({
        ...userQueries.detail(userId),
        enabled: isOpen && !!userId,
    });

    const projectOptions = useMemo(() => {
        const projects = [...(data?.iOwn ?? []), ...(data?.adminOf ?? []), ...(data?.memberOf ?? [])];
        return projects.sort((left, right) =>
            (left.name || '').localeCompare(right.name || '', undefined, { sensitivity: 'base' })
        );
    }, [data]);

    const isTitleError = title.trim().length === 0;
    const isDescriptionError = description.trim().length === 0;
    const linkedProjectId = projectId || project?._id;
    const isProjectError = !linkedProjectId;
    const authorIds = authors.flatMap((author) => {
        const authorId = author.sub?.toString().trim() ?? '';
        return authorId ? [authorId] : [];
    });
    const isAuthorsError = authorIds.length === 0;

    useEffect(() => {
        if (!isOpen || authorsTouched || !currentUser?.sub) return;
        setAuthors((currentAuthors) => (currentAuthors.length > 0 ? currentAuthors : [currentUser]));
    }, [authorsTouched, currentUser, isOpen]);

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setProject(null);
        setAuthors([]);
        setTitleTouched(false);
        setDescriptionTouched(false);
        setProjectTouched(false);
        setAuthorsTouched(false);
    };

    const handleClose = () => {
        if (isPending) return;
        resetForm();
        onClose();
    };

    const handleCreatePublication = (event?: FormEvent) => {
        event?.preventDefault();
        setTitleTouched(true);
        setDescriptionTouched(true);
        setProjectTouched(true);
        setAuthorsTouched(true);
        if (isTitleError || isDescriptionError || isProjectError || isAuthorsError || isPending || !linkedProjectId) {
            return;
        }

        if (!userId) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to create a publication' });
            return;
        }

        createPublication(
            {
                name: title.trim(),
                desc: description.trim(),
                project: linkedProjectId,
                license: 'ccby.40',
                authors: authorIds,
            },
            {
                onSuccess: (createdPublication) => {
                    enqueueSnackbar('Publication created successfully!', { variant: 'success' });
                    queryClient.invalidateQueries({ queryKey: publicationQueries.all() });
                    resetForm();
                    onClose();
                    if (createdPublication._id) {
                        navigate(`/publications/${createdPublication._id}`);
                    }
                },
                onError: () => {
                    enqueueSnackbar('Failed to create publication. Please try again.', { variant: 'error' });
                },
            }
        );
    };

    return (
        <BaseModal
            open={isOpen}
            onClose={handleClose}
            title="Create publication"
            description="A DOI is assigned when the publication is created."
            component="form"
            onSubmit={handleCreatePublication}
            body={
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    <Box sx={{ mt: 1 }}>
                        <TextField
                            label="Title"
                            value={title}
                            onChange={(event) => {
                                setTitleTouched(true);
                                setTitle(event.target.value);
                            }}
                            error={isTitleError && titleTouched}
                            helperText={isTitleError && titleTouched ? 'A title is required' : undefined}
                            fullWidth
                            required
                            size="small"
                            autoFocus
                            disabled={isPending}
                        />
                    </Box>
                    <TextField
                        label="Description"
                        value={description}
                        onChange={(event) => {
                            setDescriptionTouched(true);
                            setDescription(event.target.value);
                        }}
                        error={isDescriptionError && descriptionTouched}
                        helperText={isDescriptionError && descriptionTouched ? 'A description is required' : undefined}
                        fullWidth
                        required
                        multiline
                        minRows={3}
                        size="small"
                        disabled={isPending}
                    />
                    <UsersSelector
                        label="Authors"
                        required
                        size="small"
                        placeholder="Select authors"
                        disabled={isPending}
                        selectedUsers={authors}
                        error={isAuthorsError && authorsTouched}
                        helperText={isAuthorsError && authorsTouched ? 'At least one author is required' : undefined}
                        onSelectedUsersChange={(nextAuthors) => {
                            setAuthorsTouched(true);
                            setAuthors(nextAuthors);
                        }}
                    />
                    {!projectId && (
                        <Autocomplete
                            options={projectOptions}
                            value={project}
                            onChange={(_event, nextProject) => {
                                setProjectTouched(true);
                                setProject(nextProject);
                            }}
                            getOptionLabel={(option) => option.name || 'Untitled project'}
                            isOptionEqualToValue={(option, value) => option._id === value._id}
                            loading={isLoadingProjects}
                            disabled={isPending}
                            size="small"
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Linked project"
                                    required
                                    size="small"
                                    error={isProjectError && projectTouched}
                                    helperText={
                                        isProjectError && projectTouched ? 'A linked project is required' : undefined
                                    }
                                />
                            )}
                        />
                    )}
                </Box>
            }
            actions={
                <>
                    <Button onClick={handleClose} disabled={isPending} color="inherit" size="medium">
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isTitleError || isDescriptionError || isProjectError || isAuthorsError}
                        loading={isPending}
                        size="medium"
                        variant="contained"
                        color="primary"
                    >
                        Create publication
                    </Button>
                </>
            }
        />
    );
}

export default NewPublicationModal;
