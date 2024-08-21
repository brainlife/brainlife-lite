import Datatype from '@/components/Datatype';
import ExpandableText from '@/components/ExpandableText';
import { IApp, IDataType } from '@/models/App.model';
import { Box, Card, CardBody, CardHeader, Heading, Stack, StackDivider, Text } from '@chakra-ui/react';
import AddAppModalConfigureAppInput from './AddAppModalConfigureAppInput';
import AddAppModalConfigureAppOutput from './AddAppModalConfigureAppOutput';

export interface IAddAppModalConfigureInputs {
    input: IApp['inputs'][0];
    selectedDatasetIds: string[];
}

export interface IAddAppModalConfigureOutputs {
    output: IApp['outputs'][0];
    configs: { archive: boolean; archiveDesc: string; tags: string[] };
}

export interface IAddAppModalConfigureApp {
    onInputsConfigured: () => void;
    onOutputsConfigured: () => void;
    selectedApp: IApp;
    inputsConfig: IAddAppModalConfigureInputs[];
    outputsConfig: IAddAppModalConfigureOutputs[];
}

function AddAppModalConfigureApp({
    onInputsConfigured,
    onOutputsConfigured,
    selectedApp,
    inputsConfig,
    outputsConfig,
}: IAddAppModalConfigureApp) {
    const handleUpdateInputConfiguration = (selectedDatasetIds: string[]) => {};
    const handleUpdateOutputConfiguration = (
        outputConfig: Partial<{
            archive: boolean;
            archiveDesc: string;
            tags: string[];
        }>
    ) => {};

    return (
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
                            <Heading size="xs" textTransform="uppercase">
                                Input Configurations
                            </Heading>
                            <Box>
                                {inputsConfig.map((input) => {
                                    return (
                                        <AddAppModalConfigureAppInput
                                            onUpdateInputConfiguration={handleUpdateInputConfiguration}
                                            input={input}
                                        />
                                    );
                                })}
                            </Box>
                        </Box>
                        <Box>
                            <Heading size="xs" textTransform="uppercase">
                                Output Configurations
                            </Heading>
                            <Box>
                                {outputsConfig.map((output) => {
                                    return (
                                        <AddAppModalConfigureAppOutput
                                            onUpdateOutputConfiguration={handleUpdateOutputConfiguration}
                                            output={output}
                                        />
                                    );
                                })}
                            </Box>
                        </Box>
                    </Stack>
                </CardBody>
            </Card>
        </Box>
    );
}

export default AddAppModalConfigureApp;
