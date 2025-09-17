import DatatypeChakra from '@/components/DatatypeChakra';
import { IDataType } from '@/models/App.model';
import { Box, Button, Heading, Text } from '@chakra-ui/react';
import { IAddAppModalConfigureInput } from './AddAppModal.types';
import AddAppModalAutocompleteSelectTaskDataForApp from './AddAppModalAutocompleteSelectTaskDataForApp';
import { ITaskData } from '../../ProjectPlayground/components/ProjectProcessingPlayground.types';
import { useGetCompatibleDataForTaskInput } from '@/components/Flowchart/store/Flowchart.store.getters';

function AddAppModalConfigureAppFormComponentsInputs({
    onUpdateInputConfiguration,
    configureInput,
    isInvalid = false,
    errorMessage = '',
}: {
    onUpdateInputConfiguration: (inputId: string, selectedIds: ITaskData[]) => void;
    configureInput: IAddAppModalConfigureInput;
    isInvalid?: boolean;
    errorMessage?: string;
}) {
    const datatype = configureInput.input.datatype as IDataType;
    const taskDataCompatibleWithInput = useGetCompatibleDataForTaskInput(configureInput.input);

    const handleUpdateSelectedTaskData = (selectedData: ITaskData[]) => {
        if (!configureInput.input.id) return;
        onUpdateInputConfiguration(configureInput.input.id, selectedData);
    };

    const selectAllValidDatasets = () => {
        if (!configureInput.input.id) return;
        onUpdateInputConfiguration(configureInput.input.id, taskDataCompatibleWithInput);
    };

    return (
        <Box my="2">
            <Box display="flex" justifyContent="space-between">
                <Box>
                    <Box display="flex" alignItems="center" w="100%">
                        <Heading size="xs" mr="2" color="primary.400">
                            {configureInput?.input?.id}
                        </Heading>
                        <DatatypeChakra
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
            <AddAppModalAutocompleteSelectTaskDataForApp
                input={configureInput.input}
                selectedTaskData={configureInput.selectedTaskData}
                onUpdateSelectedTaskData={handleUpdateSelectedTaskData}
                isInvalid={isInvalid}
                errorMessage={errorMessage}
            />
        </Box>
    );
}

export default AddAppModalConfigureAppFormComponentsInputs;
