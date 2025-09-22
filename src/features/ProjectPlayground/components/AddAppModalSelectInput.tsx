import Datatype from '@/components/Datatype';
import { useGetInstanceTasksObj } from '@/components/Flowchart/store/Flowchart.store.getters';
import { IDataType } from '@/models/App.model';
import { Box, Button, Typography } from '@mui/material';
import useGetPlaygroundData from '../hooks/useGetPlaygroundData';
import { IAddAppModalConfigureInput } from './AddAppModal.types';
import { getAllCompatiblePlaygroundDataForAppInput } from './AddAppModal.utils';
import AddAppModalSelectInputAutocomplete from './AddAppModalSelectInputAutocomplete';
import { IPlaygroundData } from '../hooks/useGetPlaygroundData';

function AddAppModalSelectInput({
    inputConfig,
    isInvalid = false,
    errorMessage = '',
    onUpdateInputConfiguration,
}: {
    inputConfig: IAddAppModalConfigureInput;
    isInvalid?: boolean;
    errorMessage?: string;
    onUpdateInputConfiguration: (inputId: string, selectedTaskData: IPlaygroundData[]) => void;
}) {
    const datatype = inputConfig.input.datatype as IDataType;
    const instanceTasks = useGetInstanceTasksObj();
    const { data: playgroundData } = useGetPlaygroundData(instanceTasks?.instance._id);
    const compatiblePlaygroundDataForInput = getAllCompatiblePlaygroundDataForAppInput(
        inputConfig.input,
        playgroundData ?? []
    );

    const handleUpdateSelectedTaskData = (selectedData: IPlaygroundData[]) => {
        if (!inputConfig.input.id) return;
        onUpdateInputConfiguration(inputConfig.input.id, selectedData);
    };

    const selectAllValidDatasets = () => {
        if (!inputConfig.input.id) return;
        onUpdateInputConfiguration(inputConfig.input.id, compatiblePlaygroundDataForInput);
    };

    return (
        <Box sx={{ my: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', mb: 1 }}>
                        <Typography variant="body2" sx={{ mr: 1, color: 'primary.light' }}>
                            {inputConfig?.input?.id}
                        </Typography>
                        <Datatype
                            name={datatype?.name || ''}
                            displayMode="single-line-all"
                            datatypeTags={inputConfig?.input?.datatype_tags || []}
                            supportsGroupAnalysis={datatype?.groupAnalysis || false}
                            optional={inputConfig.input.optional}
                            size="md"
                            useShortName
                            annotations={[]}
                        />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {inputConfig.input.multi
                            ? 'Select one or more datasets to input into the app'
                            : 'Select a dataset to input into the app'}
                    </Typography>
                </Box>
                {inputConfig.input.multi && (
                    <Button
                        variant="outlined"
                        size="small"
                        color="primary"
                        onClick={selectAllValidDatasets}
                        sx={{ ml: 2, flexShrink: 0 }}
                    >
                        Select all valid datasets
                    </Button>
                )}
            </Box>
            <AddAppModalSelectInputAutocomplete
                input={inputConfig.input}
                selectedPlaygroundData={inputConfig.selectedPlaygroundData}
                onUpdateSelectedPlaygroundData={handleUpdateSelectedTaskData}
                isInvalid={isInvalid}
                errorMessage={errorMessage}
            />
        </Box>
    );
}

export default AddAppModalSelectInput;
