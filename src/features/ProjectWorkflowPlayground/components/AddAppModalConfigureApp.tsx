import Datatype from '@/components/Datatype';
import ExpandableText from '@/components/ExpandableText';
import { IApp, IDataType } from '@/models/App.model';
import { Box, Heading, ModalBody, Text } from '@chakra-ui/react';
import AddAppModalConfigureAppForm from './AddAppModalConfigureAppForm';

function AddAppModalConfigureApp({
    selectedApp,
    onBack,
    onClose,
}: {
    onBack: () => void;
    selectedApp: IApp;
    onClose: () => void;
}) {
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

                    <AddAppModalConfigureAppForm selectedApp={selectedApp} onBack={onBack} onClose={onClose} />
                </Box>
            </ModalBody>
        </>
    );
}

export default AddAppModalConfigureApp;
