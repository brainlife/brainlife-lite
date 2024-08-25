import { Box } from '@chakra-ui/react';
import { IAddAppModalConfigureInputs } from './AddAppModal.types';
import { IDataType } from '@/models/App.model';
import Datatype from '@/components/Datatype';
import AutocompleteSelectPlaygroundDatasets from './AutocompleteSelectPlaygroundDatasets';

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
            <Box mb="2">
                <Datatype
                    name={datatype?.name || ''}
                    noOfLines={2}
                    datatypeTags={configureInput?.input?.datatype_tags || []}
                    supportsJupyterNotebook={datatype?.groupAnalysis || false}
                    optional={configureInput.input.optional}
                    size="md"
                />
            </Box>
            <AutocompleteSelectPlaygroundDatasets
                isMulti={false}
                input={configureInput.input}
                selectedDatasets={configureInput.selectedDatasetIds}
                onUpdateDataset={handleUpdateSelectedIds}
            />
        </Box>
    );
}

export default AddAppModalConfigureAppInput;
