import Datatype from '@/components/Datatype';
import ExpandableText from '@/components/ExpandableText';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import { IApp, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { IInstance, ITask } from '@/models/Instance.model';
import { Box, Button, Heading, ModalBody, ModalFooter, Stack, StackDivider, Text } from '@chakra-ui/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useGetInstanceTasksObj } from '../store/Pipeline.store';
import { IAddAppModalConfigureInputs, IAddAppModalConfigureOutputs } from './AddAppModal.types';
import AddAppModalConfigureAppInput from './AddAppModalConfigureAppInput';
import AddAppModalConfigureAppOutput from './AddAppModalConfigureAppOutput';
import { getDatasetsInPipelineWithTask, getValidDataForInput } from './AutocompleteSelectPlaygroundDatasetsForApp';
import AddAppModalConfigureAppConfig from './AddAppModalConfigureAppConfig';

function getDatasetsForInput(
    input: IApp['inputs'][0],
    datasets: IDataset[],
    instanceTask: { instance: IInstance; tasks: ITask[] }
) {
    const dataInPipeline = getDatasetsInPipelineWithTask(datasets, instanceTask);
    return getValidDataForInput(input, dataInPipeline);
}

function AddAppModalConfigureApp({
    selectedApp,
    onNext,
    onBack,
}: {
    onBack: () => void;
    onNext: (arg: {
        inputsConfig: IAddAppModalConfigureInputs[];
        outputsConfig: IAddAppModalConfigureOutputs[];
    }) => void;
    selectedApp: IApp;
}) {
    const initialized = useRef(false);

    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useGetDatasetForProject(projectId, undefined);
    const instanceTasks = useGetInstanceTasksObj();
    const [inputsConfig, setInputsConfig] = useState<IAddAppModalConfigureInputs[]>([]);
    const [appConfig, setAppConfig] = useState<{}>([]);
    const [outputsConfig, setOutputsConfig] = useState<IAddAppModalConfigureOutputs[]>([]);

    // we only want this to run once initially
    useEffect(() => {
        if (!data || initialized.current) return;
        initialized.current = true;
        const allSelectedDatasetIds = new Set<string>();
        const initialInputsConfig = selectedApp.inputs.map((input) => {
            let selectedDatasetIds: string[] = [];
            getDatasetsForInput(input, data.datasets || [], instanceTasks).forEach(({ dataset, task }) => {
                if (!dataset?._id || allSelectedDatasetIds.has(dataset?._id)) return;
                allSelectedDatasetIds.add(dataset._id);
                selectedDatasetIds.push(dataset._id);
            });
            // if multi is true, we select all by default.
            if (selectedDatasetIds.length > 1) {
                selectedDatasetIds = [];
            }

            return {
                input,
                selectedDatasetIds: selectedDatasetIds,
            };
        });
        setInputsConfig(initialInputsConfig);
        console.log(selectedApp);
        setOutputsConfig(
            selectedApp.outputs.map((output) => ({
                output,
                configs: {
                    archive: false,
                    archiveDesc: '',
                    tags: [],
                },
            }))
        );
    }, [data, instanceTasks, selectedApp]);

    const handleUpdateInputConfiguration = (inputId: string, selectedIds: string[]) => {
        setInputsConfig((prev) => {
            const update = [...prev];
            const foundIndex = update.findIndex(({ input }) => input._id === inputId);
            if (foundIndex < 0) return prev;

            update[foundIndex] = {
                ...update[foundIndex],
                selectedDatasetIds: selectedIds,
            };
            return update;
        });
    };

    const handleUpdateOutputConfiguration = (config: Partial<IAddAppModalConfigureOutputs['configs']>) => {};

    const isValid = useMemo(() => {
        return inputsConfig.every(({ input, selectedDatasetIds }) => {
            if (input.optional) return true;
            return selectedDatasetIds.length > 0;
        });
    }, [inputsConfig]);

    return (
        <>
            <ModalBody py="0" mb="0" mx="16">
                <Box>
                    <Box>
                        <Heading size="md">{selectedApp?.name}</Heading>
                        <ExpandableText
                            text={
                                <Text mt="1" fontSize="xs" color="muted">
                                    {selectedApp?.desc}
                                </Text>
                            }
                            noOfLines={2}
                        />
                        <Box display="flex" my="2" bgColor="gray.50" p="2">
                            <Box w="50%">
                                <Heading size="xs">Inputs</Heading>
                                {selectedApp.inputs.length === 0 && (
                                    <Text fontSize="xs" color="warning">
                                        No inputs
                                    </Text>
                                )}
                                <Box>
                                    {selectedApp.inputs.map((input) => (
                                        <Datatype
                                            datatypeTags={input.datatype_tags || []}
                                            key={input._id}
                                            supportsJupyterNotebook={false}
                                            name={(input.datatype as IDataType)?.name || ''}
                                            size="xs"
                                            optional={input.optional}
                                        />
                                    ))}
                                </Box>
                            </Box>
                            <Box w="50%">
                                <Heading size="xs">Outputs</Heading>
                                <Box>
                                    {selectedApp.outputs.length === 0 && (
                                        <Text fontSize="xs" color="warning">
                                            No outputs
                                        </Text>
                                    )}
                                    {selectedApp.outputs.map((output) => (
                                        <Datatype
                                            datatypeTags={output.datatype_tags || []}
                                            key={output._id}
                                            supportsJupyterNotebook={false}
                                            name={(output.datatype as IDataType)?.name || ''}
                                            size="xs"
                                            optional={output.optional}
                                        />
                                    ))}
                                </Box>
                            </Box>
                        </Box>
                    </Box>

                    <Stack divider={<StackDivider />} spacing="4" mt="8">
                        <Box>
                            <Heading size="sm" textTransform="uppercase">
                                Select Input Data
                            </Heading>
                            <Box>
                                {inputsConfig.map((inputConfigObj) => {
                                    return (
                                        <AddAppModalConfigureAppInput
                                            key={inputConfigObj?.input?._id}
                                            onUpdateInputConfiguration={handleUpdateInputConfiguration}
                                            configureInput={inputConfigObj}
                                        />
                                    );
                                })}
                            </Box>
                        </Box>
                        <Box>
                            <Heading size="sm" textTransform="uppercase">
                                App Settings
                            </Heading>
                            <Box>
                                {appConfig.map((config) => {
                                    return <AddAppModalConfigureAppConfig key={inputConfigObj?.input?._id} />;
                                })}
                            </Box>
                        </Box>
                        <Box>
                            <Heading size="sm" textTransform="uppercase">
                                Output Configurations
                            </Heading>
                            <Box>
                                {outputsConfig.map((outputConfigObj) => {
                                    return (
                                        <AddAppModalConfigureAppOutput
                                            key={outputConfigObj?.output?._id}
                                            onUpdateOutputConfiguration={handleUpdateOutputConfiguration}
                                            output={outputConfigObj}
                                        />
                                    );
                                })}
                            </Box>
                        </Box>
                    </Stack>
                </Box>
            </ModalBody>
            <ModalFooter
                justifyContent="space-between"
                alignItems="flex-end"
                display="flex"
                my="0"
                pb="4"
                pt="4"
                position="sticky"
                bottom="0"
                bgColor="currBgColor"
                mx="16"
            >
                <Button w="120px" colorScheme="red" onClick={onBack}>
                    Back
                </Button>
                <Button w="140px" colorScheme="primary" isDisabled={!isValid}>
                    Continue
                </Button>
            </ModalFooter>
        </>
    );
}

export default AddAppModalConfigureApp;
