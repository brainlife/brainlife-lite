import ProjectWorkflowDataTable from '@/features/ProjectWorkflowData/components/ProjectWorkflowDataTable';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import useGetProjectById from '@/hooks/useGetProjectById';
import { IDataset } from '@/models/Dataset.model';
import {
    Box,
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
    Link as ChakraLink,
    useToast,
} from '@chakra-ui/react';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useStageData from '../hooks/useStageData';
import { useGetInstanceTasksObj } from '../store/Pipeline.store';
import TableSkeleton from '@/components/TableSkeleton';

function AddDataModal({ instanceId, isOpen, onClose }: { instanceId: string; isOpen: boolean; onClose: () => void }) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project, isLoading: getProjectIsLoading } = useGetProjectById(projectId);
    const {
        data: dataset,
        isLoading: getDatasetIsLoading,
        isRefetching,
    } = useGetDatasetForProject(project?._id, undefined);
    const toast = useToast();
    const { mutate, isPending } = useStageData();
    const [selectedRows, setSelectedRows] = useState<IDataset[]>([]);
    const instanceTask = useGetInstanceTasksObj();

    const isLoading = getProjectIsLoading || getDatasetIsLoading || isRefetching;

    const existingDatasets = useMemo(() => {
        const datasets = new Set<string>();
        for (const task of instanceTask.tasks) {
            (task.config?._outputs || []).forEach((output) => {
                if (output.dataset_id) datasets.add(output.dataset_id);
            });
        }
        return datasets;
    }, [instanceTask]);

    const handleAddData = () => {
        if (!instanceId) return;
        mutate(
            {
                instanceId: instanceId,
                datasetIds: selectedRows.map((row) => {
                    if (!row._id) throw new Error('No dataset id');
                    return row._id;
                }),
            },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Data added to pipeline',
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
                },
            }
        );
    };

    const projectHasData = dataset?.datasets && dataset?.datasets.length > 0;

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="full">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader py="2">
                    <Box>
                        <Heading mb="1" size="md">
                            Add Data to Pipeline
                        </Heading>
                        {projectHasData && (
                            <Text fontSize="md" color="muted">
                                Use the table below to select the data you want to add. You can group and filter by
                                different fields.
                            </Text>
                        )}
                    </Box>
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody display="flex" pb="0" mb="0">
                    <Box alignSelf="stretch" w="100%">
                        <Box>
                            {isLoading ? (
                                <TableSkeleton />
                            ) : projectHasData ? (
                                <ProjectWorkflowDataTable
                                    tableContainerProps={{
                                        width: '100%',
                                    }}
                                    onSelectItems={setSelectedRows}
                                    stickyFooter={false}
                                    numTotalItems={dataset?.count || 0}
                                    sizeTotalItems={dataset?.size || 0}
                                    datasets={dataset?.datasets || []}
                                    disabledDatasetIds={existingDatasets}
                                />
                            ) : (
                                <Box fontSize="sm">
                                    <Text display="inline" color="warning">
                                        This project doesn't have any data yet.{' '}
                                    </Text>
                                    <ChakraLink
                                        color="primary"
                                        display="inline"
                                        as={Link}
                                        to={`/projects/${projectId}/workflow/data`}
                                    >
                                        Click here to import data
                                    </ChakraLink>
                                </Box>
                            )}
                        </Box>
                    </Box>
                </ModalBody>

                <ModalFooter
                    justifyContent="space-between"
                    display="flex"
                    my="0"
                    py="4"
                    position="sticky"
                    bottom="0"
                    bgColor="currBgColor"
                >
                    <Button w="250px" colorScheme="red" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleAddData}
                        colorScheme="primary"
                        w="250px"
                        isLoading={isPending}
                        isDisabled={selectedRows.length === 0}
                    >
                        Import {selectedRows.length > 0 ? selectedRows.length : ''} data objects
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default AddDataModal;
