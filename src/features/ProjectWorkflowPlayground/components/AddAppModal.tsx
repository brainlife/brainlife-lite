import AppsTable from '@/features/Apps/components/AppsTable';
import useGetApps from '@/hooks/useGetApps';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import useGetProjectById from '@/hooks/useGetProjectById';
import { IBrainlifeLiteApp, IDataType } from '@/models/App.model';
import {
    Box,
    Button,
    Link as ChakraLink,
    Heading,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    ModalOverlay,
    Skeleton,
    Text,
} from '@chakra-ui/react';
import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useNodes } from 'reactflow';
import { ENodeType, INodeData, INodeDatatypeData } from '../ProjectWorkflow.types';

const pipelineContainsDatatype = (datatypes: Map<string, string[]>, datatype: IDataType) => {
    if (!datatype._id || datatypes.size === 0) return false;
    const datatypeTags = datatypes.get(datatype._id);
    if (!datatypeTags) return false; // map does not contain our datatype id
    if (datatypeTags.length === 0) return true;

    const inputDatatypeTags = (datatype.datatype_tags || []) as string[];
    return datatypeTags.every((datatypeTag) => {
        if (datatypeTag[0] === '!') {
            return !inputDatatypeTags.includes(datatypeTag.substring(1));
        } else {
            return inputDatatypeTags.includes(datatypeTag);
        }
    });
};

function AddAppModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useGetProjectById(projectId);
    const { data: dataset, isLoading: getDatasetIsLoading } = useGetDatasetForProject(project?._id, undefined);
    const { data: apps, isLoading: getAppsIsLoading, isError: getAppsIsError } = useGetApps();
    const nodes = useNodes<INodeData>();

    const projectHasData = dataset?.datasets && dataset?.datasets.length > 0;
    const pipelineHasData = useMemo(() => {
        return nodes.some((node) => node.data.nodeType === ENodeType.DATATYPE);
    }, [nodes]);

    const { validApps, invalidApps } = useMemo(() => {
        const invalidApps = new Set<string>();
        const validApps: IBrainlifeLiteApp[] = [];

        if (nodes.length === 0 || !apps) {
            return {
                validApps,
                invalidApps,
            };
        }

        const datatypesInPipeline = new Map<string, string[]>();
        nodes.forEach((node) => {
            if (node.data.nodeType !== ENodeType.DATATYPE) return;
            datatypesInPipeline.set(
                (node.data as INodeDatatypeData).datatypeId,
                (node.data as INodeDatatypeData).datatypeTags || []
            );
        });
        for (const app of apps) {
            // should not show apps that accept no inputs.
            if (app.inputs.length === 0) {
                invalidApps.add(app._id);
                continue;
            }

            // should not show apps whose inputs are all optional and dont have any overlapping datatypes
            if (
                app.inputs.every((input) => input.optional) &&
                app.inputs.every((input) => !datatypesInPipeline.has(input?._id || ''))
            ) {
                invalidApps.add(app._id);
                continue;
            }

            let isValid = true;
            for (const input of app.inputs) {
                if (input.optional) continue;

                if (!pipelineContainsDatatype(datatypesInPipeline, input.datatype as IDataType)) {
                    isValid = false;
                    break;
                }
            }

            isValid ? validApps.push(app) : invalidApps.add(app._id);
        }

        return {
            invalidApps,
            validApps,
        };
    }, [apps, nodes]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="full">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader py="2">
                    <Box>
                        <Heading mb="1" size="md">
                            Add App to Pipeline
                        </Heading>
                        {pipelineHasData && (
                            <Text fontSize="md" color="muted" fontWeight="normal">
                                Use the table below to select the app you want to add. You can group and filter by
                                different fields.{' '}
                                <b>Only apps compatible with data in this pipeline will be available.</b>
                            </Text>
                        )}
                    </Box>
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody display="flex" pb="0" mb="0">
                    <Box alignSelf="stretch" w="100%">
                        <Box>
                            {getDatasetIsLoading ? (
                                <Skeleton />
                            ) : !projectHasData ? (
                                <Box fontSize="sm">
                                    <Text display="inline" color="warning">
                                        This project doesn't have any data yet.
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
                            ) : !pipelineHasData ? (
                                <Box fontSize="sm">
                                    <Text display="inline" color="warning">
                                        This pipeline needs data in order to add apps. Exit this window and click the{' '}
                                        <b>+ Data</b> button to get started.
                                    </Text>
                                </Box>
                            ) : validApps.length === 0 ? (
                                <Box fontSize="sm">
                                    <Text display="inline" color="warning">
                                        You have data in your playground, but none of the apps available are compatible
                                        with that data. Add more data into your playground to see more app options.
                                    </Text>
                                </Box>
                            ) : (
                                <AppsTable
                                    tableContainerProps={{
                                        width: '100%',
                                    }}
                                    stickyFooter={false}
                                    numTotalItems={validApps.length || 0}
                                    disabledIds={invalidApps}
                                    apps={apps || []}
                                    onSelectItems={() => {}}
                                />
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
                    <Box>
                        <Button colorScheme="primary" w="250px" isDisabled={true}>
                            Add app
                        </Button>
                        <Button ml="2" colorScheme="primary" w="250px" isDisabled={true}>
                            Add app to group
                        </Button>
                    </Box>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default AddAppModal;
