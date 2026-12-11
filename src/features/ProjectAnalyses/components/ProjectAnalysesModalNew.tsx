import BaseModal from '@/components/Layout/BaseModal';
import { publicationQueries } from '@/domains/publication/publicationQueries';
import { projectQueries } from '@/domains/project/projectQueries';
import { Box, Button, Divider, Stack, Typography } from '@mui/material';
import ProjectAnalysesModalNewNotebookListItem from '@features/ProjectAnalyses/components/ProjectAnalysesModalNewNotebookListItem';
import useCreateTaskById from '@/domains/instance/useCreateAnalysisTaskById';
import useGetOrCreateAnalysisInstance from '@/domains/instance/useGetOrCreateAnalysisInstance';
import { IGAArchive, IPublication, IPublicationRelease } from '@/domains/publication/Publication.model';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

export enum ProjectAnalysesModalNewNotebookListItemTemplateApp {
    PYTHON_APP = 'brainlife/ga-python',
    MATLAB_APP = 'brainlife/ga-octave',
}

export enum ProjectAnalysesModalNewNotebookListItemTemplate {
    PYTHON = 'BLANK_TEMPLATE_PYTHON',
    MATLAB = 'BLANK_TEMPLATE_MATLAB',
}

const NotebookTemplateDefaults: (IGAArchive & { desc: string })[] = [
    {
        _id: ProjectAnalysesModalNewNotebookListItemTemplate.PYTHON,
        name: 'Python3',
        desc: 'Python Notebook',
        container: 'brainlife/ga-python:lab328-dipy141-pybrainlife-1.0',
    },
    {
        _id: ProjectAnalysesModalNewNotebookListItemTemplate.MATLAB,
        name: 'Octave - Matlab',
        desc: 'Octave Notebook (lab-2.1.1)',
        container: 'brainlife/ga-octave:1.0',
    },
];

const sectionLabelSx = {
    display: 'block',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: 'text.secondary',
    typography: 'caption',
    fontWeight: 700,
    lineHeight: 1.4,
} as const;

function ProjectAnalysesModalNew({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const { mutate, isPending } = useCreateTaskById();
    const { enqueueSnackbar } = useSnackbar();
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { data: instance } = useGetOrCreateAnalysisInstance(project?.group_id);
    const { data } = useQuery(publicationQueries.containingNotebooks());
    const [selectedNotebook, setSelectedNotebook] = useState<IGAArchive>();

    const publicationNotebookReleaseList = useMemo(() => {
        if (!data?.pubs) return [];
        const publicationNotebookObjects: {
            publication: IPublication;
            notebook: IGAArchive;
            release: IPublicationRelease;
        }[] = [];
        data.pubs.forEach((publication) => {
            if (!publication.releases) return;
            publication.releases.forEach((release) => {
                if (!release.gaarchives) return;
                release.gaarchives.forEach((archive) => {
                    publicationNotebookObjects.push({
                        publication,
                        notebook: archive,
                        release: release,
                    });
                });
            });
        });
        return publicationNotebookObjects;
    }, [data]);

    const handleSelect = (notebook: IGAArchive) => {
        setSelectedNotebook(notebook);
    };

    const handleClose = () => {
        if (isPending) return;
        setSelectedNotebook(undefined);
        onClose();
    };

    const handleCreateAnalysis = () => {
        if (!selectedNotebook) return;
        if (!instance?._id) return;

        mutate(
            {
                analysis: {
                    _id: selectedNotebook?._id,
                    container: selectedNotebook?.container,
                    name: selectedNotebook?.name,
                    dataset_id: selectedNotebook?.dataset_id,
                },
                instanceId: instance?._id,
                groupId: project?.group_id,
            },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Analysis created' });
                    setSelectedNotebook(undefined);
                    onClose();
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error creating this analysis' });
                    setSelectedNotebook(undefined);
                    onClose();
                },
            }
        );
    };

    const selectedLabel = selectedNotebook?.notebook || selectedNotebook?.name;

    return (
        <BaseModal
            open={isOpen}
            onClose={handleClose}
            title="New analysis"
            description="Select a computational environment. Start from a blank kernel, or reuse a notebook archived with a publication."
            body={
                <>
                    <Typography variant="caption" sx={{ ...sectionLabelSx, mb: 1 }}>
                        Blank Template Notebooks
                    </Typography>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                            gap: 1,
                        }}
                    >
                        {NotebookTemplateDefaults.map(({ _id, name, desc, container }) => (
                            <ProjectAnalysesModalNewNotebookListItem
                                key={_id}
                                notebook={{ _id, name: desc, notebook: name, container }}
                                isSelected={selectedNotebook?._id === _id}
                                onSelect={handleSelect}
                            />
                        ))}
                    </Box>

                    <Divider sx={{ my: 2.5 }} />

                    <Box
                        sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1, mb: 1 }}
                    >
                        <Typography variant="caption" sx={sectionLabelSx}>
                            Notebooks from Publications
                        </Typography>
                        {publicationNotebookReleaseList.length > 0 && (
                            <Typography variant="caption" color="text.secondary">
                                {publicationNotebookReleaseList.length}
                            </Typography>
                        )}
                    </Box>
                    {publicationNotebookReleaseList.length === 0 ? (
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55, py: 0.5 }}>
                            No notebooks have been archived with a publication yet.
                        </Typography>
                    ) : (
                        <Stack spacing={1}>
                            {publicationNotebookReleaseList.map(({ publication, release, notebook }) => (
                                <ProjectAnalysesModalNewNotebookListItem
                                    key={notebook._id}
                                    publication={publication}
                                    release={release}
                                    notebook={notebook}
                                    isSelected={selectedNotebook?._id === notebook._id}
                                    onSelect={handleSelect}
                                />
                            ))}
                        </Stack>
                    )}
                </>
            }
            actions={
                <>
                    {selectedLabel && (
                        <Typography variant="caption" color="text.secondary" sx={{ mr: 'auto', pr: 2 }} noWrap>
                            {selectedLabel}
                        </Typography>
                    )}
                    <Button
                        size="small"
                        onClick={handleClose}
                        disabled={isPending}
                        color="inherit"
                        sx={{ color: 'text.secondary' }}
                    >
                        Cancel
                    </Button>
                    <Button
                        size="small"
                        variant="contained"
                        disabled={!selectedNotebook}
                        loading={isPending}
                        onClick={handleCreateAnalysis}
                    >
                        Create
                    </Button>
                </>
            }
        />
    );
}

export default ProjectAnalysesModalNew;
