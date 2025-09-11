import { projectQueries } from '@/hooks/projectQueries';
import {
    Button,
    Heading,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    ModalOverlay,
    Text,
    useToast,
} from '@chakra-ui/react';
import ProjectAnalysesModalNewNotebookListItem from '@features/ProjectAnalyses/components/ProjectAnalysesModalNewNotebookListItem';
import useCreateTaskById from '@hooks/useCreateAnalysisTaskById';
import useGetOrCreateAnalysisInstance from '@hooks/useGetAnalysisInstance';
import useGetPublicationsContainingNotebooks from '@hooks/useGetPublicationsContainingNotebooks';
import { IGAArchive, IPublication, IPublicationRelease } from '@models/Publication.model';
import { useQuery } from '@tanstack/react-query';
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

function ProjectAnalysesModalNew({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const { mutate, isPending } = useCreateTaskById();
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { data: instance } = useGetOrCreateAnalysisInstance(project?.group_id);
    const { data } = useGetPublicationsContainingNotebooks();
    const [selectedNotebook, setSelectedNotebook] = useState<IGAArchive>();

    const publicationNotebookReleaseList = useMemo(() => {
        if (!data?.pubs) return [];
        // initially, we set two defaults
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
            },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Analysis created',
                        position: 'top-right',
                        isClosable: true,
                    });
                    onClose();
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error',
                        position: 'top-right',
                        isClosable: true,
                    });
                    onClose();
                },
            }
        );
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <ModalOverlay />
            <ModalContent maxH="80vh" overflowY="auto" width="70vw" maxW="70vw" minW="md">
                <ModalHeader>New Analysis</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    <Text mb="2">Select from either a blank template below, or a published notebook.</Text>
                    <Heading size="sm" bgColor="gray.100" borderRadius="sm" p="2">
                        Blank Templates
                    </Heading>
                    {NotebookTemplateDefaults.map(({ _id, name, desc, container }) => (
                        <ProjectAnalysesModalNewNotebookListItem
                            key={_id}
                            notebook={{ _id, name: desc, notebook: name, container }}
                            isSelected={selectedNotebook?._id === _id}
                            onSelect={handleSelect}
                        />
                    ))}

                    <Heading size="sm" bgColor="gray.100" borderRadius="sm" p="2">
                        Published Notebooks
                    </Heading>
                    {(publicationNotebookReleaseList || []).length === 0 && (
                        <Text color="warning" my="2">
                            No published notebooks
                        </Text>
                    )}
                    {(publicationNotebookReleaseList || []).map(({ publication, release, notebook }) => (
                        <ProjectAnalysesModalNewNotebookListItem
                            key={notebook._id}
                            publication={publication}
                            release={release}
                            notebook={notebook}
                            isSelected={selectedNotebook?._id === notebook._id}
                            onSelect={handleSelect}
                        />
                    ))}
                </ModalBody>

                <ModalFooter
                    display="flex"
                    justifyContent="space-between"
                    position="sticky"
                    zIndex={999}
                    bottom="0"
                    bgColor="currBgColor"
                >
                    <Button w="200px" colorScheme="red" isDisabled={isPending} mr={3} onClick={onClose}>
                        Close
                    </Button>
                    <Button
                        w="200px"
                        colorScheme="blue"
                        isDisabled={!selectedNotebook}
                        isLoading={isPending}
                        onClick={handleCreateAnalysis}
                    >
                        Create
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default ProjectAnalysesModalNew;
