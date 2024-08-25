import { Box, Heading, Text } from '@chakra-ui/react';
import { IAddAppModalConfigureInputs } from './AddAppModal.types';
import { IDataType } from '@/models/App.model';
import Datatype from '@/components/Datatype';
import AutocompleteSelectPlaygroundDatasetsForApp from './AutocompleteSelectPlaygroundDatasetsForApp';

function AddAppModalConfigureAppInput({
    onUpdateInputConfiguration,
    configureInput,
}: {
    onUpdateInputConfiguration: (inputI: string, selectedIds: string[]) => void;
    configureInput: IAddAppModalConfigureInputs;
}) {
    const datatype = configureInput.input.datatype as IDataType;

    const handleUpdateSelectedIds = (selectedDatasetIds: string[]) => {
        if (!configureInput.input._id) return;
        onUpdateInputConfiguration(configureInput.input._id, selectedDatasetIds);
    };

    return (
        <Box my="2">
            <Box display="flex" alignItems="center">
                <Heading size="xs" color="muted" mr="2">
                    {configureInput?.input?.id}
                </Heading>
                <Datatype
                    name={datatype?.name || ''}
                    noOfLines={2}
                    datatypeTags={configureInput?.input?.datatype_tags || []}
                    supportsJupyterNotebook={datatype?.groupAnalysis || false}
                    optional={configureInput.input.optional}
                    size="md"
                />
            </Box>
            <Box mb="2">
                <Text color="muted" fontSize="xs">
                    {configureInput.input.multi
                        ? 'Select one or more datasets to input into the app'
                        : 'Select a dataset to input into the app'}
                </Text>
            </Box>
            <AutocompleteSelectPlaygroundDatasetsForApp
                input={configureInput.input}
                selectedDatasets={configureInput.selectedDatasetIds}
                onUpdateDataset={handleUpdateSelectedIds}
            />
        </Box>
    );
}

export default AddAppModalConfigureAppInput;
