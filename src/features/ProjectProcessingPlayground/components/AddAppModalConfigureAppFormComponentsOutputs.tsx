import { Box, Checkbox, FormControl, Heading, Text, Textarea } from '@chakra-ui/react';
import { ChangeEvent } from 'react';
import { IAddAppModalConfigureOutput } from './AddAppModal.types';
import AddAppModalConfigureAppFormComponentsOutputsTags from './AddAppModalConfigureAppFormComponentsOutputsTags';
import { IAutocompleteBaseOption } from '@/components/AutocompleteChakra/AutocompleteChakra.types';
import { MultiValue } from 'chakra-react-select';

function AddAppModalConfigureAppFormComponentsOutputs({
    outputConfigs,
    onUpdateOutputConfiguration,
}: {
    outputConfigs: IAddAppModalConfigureOutput;
    onUpdateOutputConfiguration: (outputArgs: Partial<IAddAppModalConfigureOutput>) => void;
}) {
    const updateConfigs = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (event.target.name === 'archive') {
            onUpdateOutputConfiguration({
                archive: (event as ChangeEvent<HTMLInputElement>).target.checked,
            });
        } else if (event.target.name === 'archiveDesc') {
            onUpdateOutputConfiguration({
                archiveDesc: (event as ChangeEvent<HTMLTextAreaElement>).target.value,
            });
        }
    };

    const handleUpdateTags = (newValue: MultiValue<IAutocompleteBaseOption<string>>) => {
        onUpdateOutputConfiguration({
            tags: newValue.map((x) => x.value),
        });
    };

    return (
        <Box my="4">
            <FormControl display="flex" flexDirection="column">
                <Heading size="xs" color="primary.400" mb="1">
                    Archive Output
                </Heading>
                <Box display="flex">
                    <Checkbox
                        name="archive"
                        size="lg"
                        mt="1"
                        mr="4"
                        checked={outputConfigs.archive}
                        onChange={updateConfigs}
                    />
                    <Text fontSize="xs" color="muted">
                        By default, datasets produced by the apps are not archived. If you would like to archive them,
                        check the checkbox.
                    </Text>
                </Box>
            </FormControl>
            {outputConfigs.archive && (
                <Box borderLeft="4px solid" borderColor="gray.200" paddingLeft="8" my="4">
                    <FormControl my="4">
                        <Heading size="xs" color="primary.400">
                            Annotations
                        </Heading>
                        <Text fontSize="xs" color="muted" mb="2">
                            Add annotations to all of the archived data produced by the app
                        </Text>
                        <AddAppModalConfigureAppFormComponentsOutputsTags
                            onChange={handleUpdateTags}
                            selectedTags={outputConfigs.tags}
                        />
                    </FormControl>
                    <FormControl my="4">
                        <Heading size="xs" color="primary.400">
                            Description
                        </Heading>
                        <Text fontSize="xs" color="muted" mb="2">
                            Give a description for all of the archived data produced by the app
                        </Text>
                        <Textarea
                            placeholder="optional description..."
                            name="archiveDesc"
                            value={outputConfigs.archiveDesc}
                            size="sm"
                            onChange={updateConfigs}
                        />
                    </FormControl>
                </Box>
            )}
        </Box>
    );
}

export default AddAppModalConfigureAppFormComponentsOutputs;
