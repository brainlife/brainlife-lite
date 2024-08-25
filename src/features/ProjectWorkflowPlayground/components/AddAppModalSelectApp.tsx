import AppsTable from '@/features/Apps/components/AppsTable';
import useGetAppByIdAsync from '@/hooks/useGetAppByIdAsync';
import useGetApps from '@/hooks/useGetApps';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import useGetProjectById from '@/hooks/useGetProjectById';
import { IApp, IBrainlifeLiteApp, IDataType } from '@/models/App.model';
import { Box, Button, Link as ChakraLink, ModalBody, ModalFooter, Skeleton, Text } from '@chakra-ui/react';
import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useNodes } from 'reactflow';
import { ENodeType, INodeData, INodeDatatypeData } from '../ProjectWorkflow.types';

const playgroundContainsDatatype = (datatypes: Map<string, string[]>, datatype: IDataType) => {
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

function AddAppModalSelectApp({ onNext, onClose }: { onNext: (app: IApp) => void; onClose: () => void }) {
    const [selectedApp, setSelectedApp] = useState<IApp>();

    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useGetProjectById(projectId);

    const { data: dataset, isLoading: getDatasetIsLoading } = useGetDatasetForProject(project?._id, undefined);
    const { data: apps, isLoading: getAppsIsLoading } = useGetApps();
    const { mutateAsync, isPending } = useGetAppByIdAsync();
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

                if (!playgroundContainsDatatype(datatypesInPipeline, input.datatype as IDataType)) {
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

    const handleSelectApp = async () => {
        const app = await mutateAsync(selectedApp?._id);
        if (!app) return;
        onNext(app);
    };

    if (getAppsIsLoading || getDatasetIsLoading) {
        return (
            <Box>
                <Skeleton mt="16" h="calc(100vh - 248px)" mx="16" />
            </Box>
        );
    }

    return (
        <>
            <ModalBody py="0" mb="0" mx="16">
                <Box>
                    {getDatasetIsLoading ? (
                        <Skeleton />
                    ) : !projectHasData ? (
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
                                You have data in your playground, but none of the apps available are compatible with
                                that data. Add more data into your playground to see more app options.
                            </Text>
                        </Box>
                    ) : (
                        <AppsTable
                            tableContainerProps={{
                                width: '100%',
                                maxHeight: 'calc(100vh - 264px)',
                                overflowY: 'auto',
                            }}
                            stickyFooter={false}
                            numTotalItems={validApps.length || 0}
                            disabledIds={invalidApps}
                            apps={apps || []}
                            onSelectItem={setSelectedApp}
                        />
                    )}
                </Box>
            </ModalBody>
            <ModalFooter
                justifyContent="space-between"
                alignItems="flex-end"
                display="flex"
                my="0"
                pb="4"
                pt="0"
                position="sticky"
                bottom="0"
                bgColor="currBgColor"
                mx="16"
            >
                <Button w="120px" colorScheme="red" onClick={onClose}>
                    Cancel
                </Button>
                <Text fontSize="xs" color="muted" fontWeight="normal" mx="8">
                    Use the table to select the app you want to add. You can group and filter by different fields.{' '}
                    <b>Only apps compatible with data in this pipeline will be available.</b>
                </Text>
                <Button
                    w="140px"
                    colorScheme="primary"
                    onClick={handleSelectApp}
                    isDisabled={selectedApp === undefined}
                    isLoading={isPending}
                >
                    Select App
                </Button>
            </ModalFooter>
        </>
    );
}

const MemoizedAddAppModalSelectApp = React.memo(AddAppModalSelectApp);
export default MemoizedAddAppModalSelectApp;
