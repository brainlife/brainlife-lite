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
    HTMLChakraProps,
} from '@chakra-ui/react';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useStageData from '../hooks/useStageData';
import TableSkeleton from '@/components/TableSkeleton';
import DataTable from '@/features/ProjectWorkflowData/components/DataTable';
import { useGetInstancesTasksObj, useGetTaskData } from '@/components/Flowchart/store/Flowchart.store.getters';

const tableContainerProps: HTMLChakraProps<'div'> = {
    width: '100%',
    maxHeight: 'calc(100vh - 268px)',
    overflowY: 'auto',
};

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
    const instancesTasks = useGetInstancesTasksObj();
    const taskData = useGetTaskData();

    // todo remove
    const instanceTask = instancesTasks[0];

    const isLoading = getProjectIsLoading || getDatasetIsLoading || isRefetching;

    const { validDatasets, invalidDatasets } = useMemo(() => {
        const validDatasets: IDataset[] = [];
        const disabledDatasets = new Set<string>();

        if (!dataset || !instanceTask) {
            return {
                validDatasets,
                invalidDatasets: disabledDatasets,
            };
        }

        for (const data of taskData) {
            if (data.datasetId) disabledDatasets.add(data.datasetId);
        }

        dataset.datasets.forEach((dataset) => {
            const datasetId = dataset._id;
            if (!datasetId) return;

            if (!disabledDatasets.has(datasetId)) {
                validDatasets.push(dataset);
            }
        });

        return {
            validDatasets,
            invalidDatasets: disabledDatasets,
        };
    }, [dataset, instanceTask, taskData]);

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

    const size = useMemo(() => {
        return validDatasets.reduce((acc, curr) => acc + (curr.size || 0), 0);
    }, [validDatasets]);

    const projectHasData = dataset?.datasets && dataset?.datasets.length > 0;

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="full">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader py="2" mx="16">
                    <Box>
                        <Heading mt="2" size="md">
                            Add Data to Playground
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
                <ModalBody display="flex" pb="0" mb="0" mx="16">
                    <Box alignSelf="stretch" w="100%">
                        <Box>
                            {isLoading ? (
                                <TableSkeleton />
                            ) : projectHasData ? (
                                <DataTable
                                    tableContainerProps={tableContainerProps}
                                    onSelectItems={setSelectedRows}
                                    stickyFooter={false}
                                    numTotalItems={validDatasets.length}
                                    sizeTotalItems={size}
                                    datasets={[...(dataset.datasets || [])]}
                                    disabledDatasetIds={invalidDatasets}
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
                    mx="16"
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
