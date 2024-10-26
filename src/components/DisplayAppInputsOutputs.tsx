import Datatype from '@/components/Datatype';
import { IApp, IDataType } from '@/models/App.model';
import { IRule } from '@/models/Pipeline.model';
import { Box, Heading, Text } from '@chakra-ui/react';

function DisplayAppInputsOutputs({ app, rule }: { app: IApp | undefined | null; rule?: IRule }) {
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
                    {app.inputs.map((input) => {
                        const isSkipped = !!rule && rule?.input_selection?.[input?.id || ''] === 'ignore';
                        return (
                            <Datatype
                                datatypeTags={input.datatype_tags || []}
                                key={input.id}
                                supportsJupyterNotebook={false}
                                name={(input.datatype as IDataType)?.name || ''}
                                size="sm"
                                optional={input.optional}
                                skipped={isSkipped}
                            />
                        );
                    })}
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
                    {app.outputs.map((output) => {
                        const isSkipped = !!rule && !rule?.archive?.[output?.id || '']?.do;
                        console.log({ rule });
                        const outputTags = rule?.output_tags?.[output?.id || ''] || [];
                        return (
                            <Box key={output.id} display="flex" alignItems="center">
                                <Datatype
                                    datatypeTags={output.datatype_tags || []}
                                    datatypesPass={output.datatype_tags_pass || undefined}
                                    supportsJupyterNotebook={false}
                                    name={(output.datatype as IDataType)?.name || ''}
                                    size="sm"
                                    optional={output.optional}
                                    skipped={isSkipped}
                                    tags={outputTags}
                                />
                            </Box>
                        );
                    })}
                </Box>
            </Box>
        </Box>
    );
}

export default DisplayAppInputsOutputs;
