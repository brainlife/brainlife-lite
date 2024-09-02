import AppsTable from '@/features/Apps/components/AppsTable';
import useGetAppByIdAsync from '@/hooks/useGetAppByIdAsync';
import useGetApps from '@/hooks/useGetApps';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import useGetProjectById from '@/hooks/useGetProjectById';
import { IApp, IBrainlifeLiteApp, IDataType } from '@/models/App.model';
import {
    Box,
    Button,
    Link as ChakraLink,
    HTMLChakraProps,
    ModalBody,
    ModalFooter,
    Skeleton,
    Text,
} from '@chakra-ui/react';
import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { datatypeTagsMatch } from '../ProjectWorkflow.helpers';
import { ENodeType, INodeDatatypeData } from '../ProjectWorkflow.types';
import { useGetFlowchartNodes, useGetInstanceTasksObj } from '../store/Playground.store';

const inputCompatibleWithPlaygroundDatatypes = (
    playgroundDatatypesToDatatypeTagsMap: Map<string, string[]>,
    inputDatatype: IDataType
) => {
    if (!inputDatatype._id || playgroundDatatypesToDatatypeTagsMap.size === 0) return false;
    const playgroundDatatypeTags = playgroundDatatypesToDatatypeTagsMap.get(inputDatatype._id);
    if (!playgroundDatatypeTags) return false; // map does not contain our datatype id
    if (playgroundDatatypeTags.length === 0) return true;

    const inputDatatypeTags = (inputDatatype.datatype_tags || []) as string[];

    return datatypeTagsMatch(inputDatatypeTags, playgroundDatatypeTags);
};

const tableContainerProps: HTMLChakraProps<'div'> = {
    width: '100%',
    maxHeight: 'calc(100vh - 278px)',
    overflowY: 'auto',
};

function AddAppModalSelectApp({ onNext, onClose }: { onNext: (app: IApp) => void; onClose: () => void }) {
    const [selectedApp, setSelectedApp] = useState<IApp>();

    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useGetProjectById(projectId);
    const { data: dataset, isLoading: getDatasetIsLoading } = useGetDatasetForProject(project?._id, undefined);
    const { data: apps, isLoading: getAppsIsLoading } = useGetApps();
    const { mutateAsync, isPending } = useGetAppByIdAsync();
    const nodes = useGetFlowchartNodes();
    const instanceTaskObj = useGetInstanceTasksObj();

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

        const playgroundDatatypesToDatatypeTagsMap = new Map<string, string[]>();
        nodes.forEach((node) => {
            if (node.data.nodeType !== ENodeType.DATATYPE) return;
            const nodeData = node.data as INodeDatatypeData;
            const taskForThisNode = instanceTaskObj.tasks.find((task) => task._id === nodeData.taskId);
            if (!taskForThisNode) return;
            const outputForThisTask = (taskForThisNode.config?._outputs || []).find(
                (output) => output.id === nodeData.outputId
            );
            if (!outputForThisTask) return;
            playgroundDatatypesToDatatypeTagsMap.set(
                outputForThisTask.datatype as string,
                outputForThisTask.datatype_tags || []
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
                app.inputs.every((input) => !playgroundDatatypesToDatatypeTagsMap.has(input?._id || ''))
            ) {
                invalidApps.add(app._id);
                continue;
            }

            let isValid = true;
            for (const input of app.inputs) {
                if (input.optional) continue;

                if (
                    !inputCompatibleWithPlaygroundDatatypes(
                        playgroundDatatypesToDatatypeTagsMap,
                        input.datatype as IDataType
                    )
                ) {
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
                            tableContainerProps={tableContainerProps}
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
