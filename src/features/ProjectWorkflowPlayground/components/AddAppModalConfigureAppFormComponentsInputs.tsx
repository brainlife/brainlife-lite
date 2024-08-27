import Datatype from '@/components/Datatype';
import { IDataType } from '@/models/App.model';
import { Box, Button, Heading, Text } from '@chakra-ui/react';
import { useGetPlaygroundDatasetsWithTaskForInput } from '../store/Playground.store';
import { IAddAppModalConfigureInput } from './AddAppModal.types';
import AutocompleteSelectPlaygroundDatasetsForApp from './AutocompleteSelectPlaygroundDatasetsForApp';

function AddAppModalConfigureAppFormComponentsInputs({
    onUpdateInputConfiguration,
    configureInput,
    isInvalid = false,
    errorMessage = '',
}: {
    onUpdateInputConfiguration: (inputI: string, selectedIds: string[]) => void;
    configureInput: IAddAppModalConfigureInput;
    isInvalid?: boolean;
    errorMessage?: string;
}) {
    const datatype = configureInput.input.datatype as IDataType;
    const inputPlaygroundDatasets = useGetPlaygroundDatasetsWithTaskForInput(configureInput.input);

    const handleUpdateSelectedIds = (selectedDatasetIds: string[]) => {
        if (!configureInput.input._id) return;
        onUpdateInputConfiguration(configureInput.input._id, selectedDatasetIds);
    };

    const selectAllValidDatasets = () => {
        if (!configureInput.input._id) return;
        onUpdateInputConfiguration(
            configureInput.input._id,
            inputPlaygroundDatasets.map(({ dataset }) => dataset._id as string)
        );
    };

    return (
        <Box my="2">
            <Box display="flex" justifyContent="space-between">
                <Box>
                    <Box display="flex" alignItems="center" w="100%">
                        <Heading size="xs" mr="2" color="primary.400">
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
                    <Text color="muted" fontSize="xs" mb="2">
                        {configureInput.input.multi
                            ? 'Select one or more datasets to input into the app'
                            : 'Select a dataset to input into the app'}
                    </Text>
                </Box>
                {configureInput.input.multi && (
                    <Button size="sm" colorScheme="primary" onClick={selectAllValidDatasets}>
                        Select all valid datasets
                    </Button>
                )}
            </Box>
            <AutocompleteSelectPlaygroundDatasetsForApp
                input={configureInput.input}
                selectedDatasets={configureInput.selectedDatasetIds}
                onUpdateDataset={handleUpdateSelectedIds}
                isInvalid={isInvalid}
                errorMessage={errorMessage}
            />
        </Box>
    );
}

export default AddAppModalConfigureAppFormComponentsInputs;
