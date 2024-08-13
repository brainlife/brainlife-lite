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
} from '@chakra-ui/react';

function AddAppModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} size="full">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader py="2">
                    <Box>
                        <Heading mb="1" size="md">
                            Add Data to Pipeline
                        </Heading>
                        {/* {projectHasData && (
                            <Text fontSize="md" color="muted">
                                Use the table below to select the data you want to add. You can group and filter by
                                different fields.
                            </Text>
                        )} */}
                    </Box>
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody display="flex" pb="0" mb="0">
                    <Box alignSelf="stretch" w="100%">
                        <Box>
                            {/* {isLoading ? (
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
                            )} */}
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
                    <Button colorScheme="primary" w="250px">
                        Add app
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default AddAppModal;
