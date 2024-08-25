import Datatype from '@/components/Datatype';
import ExpandableText from '@/components/ExpandableText';
import { IApp, IDataType } from '@/models/App.model';
import {
    Box,
    Button,
    Card,
    CardBody,
    CardHeader,
    Heading,
    ModalBody,
    ModalFooter,
    Stack,
    StackDivider,
    Text,
} from '@chakra-ui/react';
import { IAddAppModalConfigureInputs, IAddAppModalConfigureOutputs } from './AddAppModal.types';
import AddAppModalConfigureAppInput from './AddAppModalConfigureAppInput';
import AddAppModalConfigureAppOutput from './AddAppModalConfigureAppOutput';
import { useEffect, useState } from 'react';
import { getDatasetsInPipelineWithTask } from './AutocompleteSelectPlaygroundDatasets';
import { IDataset } from '@/models/Dataset.model';
import { IInstance, ITask } from '@/models/Instance.model';

function getInitialSelectedDatasetIds(
    inputDatatypeId: string,
    datasets: IDataset[],
    instanceTask: { instance: IInstance; tasks: ITask[] }
) {
    const dataInPipeline = getDatasetsInPipelineWithTask(datasets, instanceTask);
    const validData = getValidDataForInput(inputDatatypeId, dataInPipeline);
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
    const [inputsConfig, setInputsConfig] = useState<IAddAppModalConfigureInputs[]>([]);
    const [outputsConfig, setOutputsConfig] = useState<IAddAppModalConfigureOutputs[]>([]);
    // const [appConfig, setAppConfig] = useState<{}>([]);

    useEffect(() => {
        const initialInputsConfig = selectedApp.inputs.map((input) => {
            return {
                input,
                selectedDatasetIds: getInitialSelectedDatasetIds((input.datatype as IDataType)?._id),
            };
        });
        setInputsConfig(initialInputsConfig);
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
    }, [selectedApp]);

    console.log({ app: selectedApp.config });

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

    const handleUpdateOutputConfiguration = (config: Parital<IAddAppModalConfigureOutputs['configs']>) => {};

    return (
        <>
            <ModalBody py="0" mb="0" mx="16">
                <Box>
                    <Card variant="outline">
                        <CardHeader pb="0">
                            <Box>
                                <Heading size="sm">{selectedApp?.name}</Heading>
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
                        </CardHeader>

                        <CardBody my="0">
                            <Stack divider={<StackDivider />} spacing="4">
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
                                        {/* {inputsConfig.map((inputConfigObj) => {
                                            return (
                                                <AddAppModalConfigureAppInput
                                                    key={inputConfigObj?.input?._id}
                                                    onUpdateInputConfiguration={handleUpdateInputConfiguration}
                                                    configureInput={inputConfigObj}
                                                />
                                            );
                                        })} */}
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
                        </CardBody>
                    </Card>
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
                <Button w="120px" colorScheme="red" onClick={onBack}>
                    Back
                </Button>
                <Button w="140px" colorScheme="primary">
                    Continue
                </Button>
            </ModalFooter>
        </>
    );
}

export default AddAppModalConfigureApp;
