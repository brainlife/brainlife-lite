import Datatype from '@/components/Datatype';
import { IApp, IDataType } from '@/models/App.model';
import { Heading, Box, Text } from '@chakra-ui/react';

function DisplayAppInputsOutputs({ app }: { app: IApp | undefined | null }) {
    if (!app) {
        return (
            <Box>
                <Text color="warning">No app</Text>
            </Box>
        );
    }

    return (
        <Box display="flex" p="2">
            <Box w="50%">
                <Heading size="xs">Inputs</Heading>
                {app.inputs.length === 0 && (
                    <Text fontSize="xs" color="warning">
                        No inputs
                    </Text>
                )}
                <Box>
                    {app.inputs.map((input) => (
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
                    {app.outputs.length === 0 && (
                        <Text fontSize="xs" color="warning">
                            No outputs
                        </Text>
                    )}
                    {app.outputs.map((output) => (
                        <Datatype
                            datatypeTags={output.datatype_tags || []}
                            key={output._id}
                            datatypesPass={output.datatype_tags_pass || undefined}
                            supportsJupyterNotebook={false}
                            name={(output.datatype as IDataType)?.name || ''}
                            size="xs"
                            optional={output.optional}
                        />
                    ))}
                </Box>
            </Box>
        </Box>
    );
}

export default DisplayAppInputsOutputs;
