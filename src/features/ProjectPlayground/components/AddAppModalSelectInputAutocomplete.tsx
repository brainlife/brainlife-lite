import Datatype from '@/components/Datatype';
import { useGetInstanceTasksObj } from '@/components/Flowchart/store/Flowchart.store.getters';
import TaskStatusIcon from '@/components/TaskStatusIcon';
import { datasetQueries } from '@/hooks/datasetQueries';
import { IApp } from '@/models/App.model';
import { ETaskStatus } from '@/models/Instance.model';
import { Autocomplete, Box, Card, CardContent, FormControl, IconButton, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { XIcon } from 'lucide-react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import useGetPlaygroundData from '../hooks/useGetPlaygroundData';
import {
    getAllCompatiblePlaygroundDataForAppInput,
    getTaskFromInstanceTasksHelper,
    getTaskInputFromInstanceTasksHelper,
    getTaskOutputFromInstanceTasksHelper,
} from './AddAppModal.utils';
import { IPlaygroundData } from '../hooks/useGetPlaygroundData';

function AddAppModalSelectInputAutocompleteOption({
    taskId,
    dtvTaskId,
    datasetId,
    inputOrOutputId,
    datatypeTags,
    datatype,
    taskDataId,
    onDelete,
}: IPlaygroundData & { onDelete?: (taskDataId: string) => void }) {
    const { projectId } = useParams<{ projectId: string }>();
    const instanceTasks = useGetInstanceTasksObj();
    const { data: datasets } = useQuery(datasetQueries.project.id(projectId, datasetId));

    const task = getTaskFromInstanceTasksHelper(taskId, instanceTasks);
    const dtvTask = getTaskFromInstanceTasksHelper(dtvTaskId, instanceTasks);
    const dataset = datasets?.datasets.find((dataset) => dataset._id === datasetId);

    const taskToDisplay = useMemo(() => {
        // this defines the hierarchy that we care about in terms of status important: dta > dtv > task
        // The existence of a dta task implies dtv success, the existence of a dtv task implies task success
        let taskToDisplay;
        if (task?.status === ETaskStatus.RUNNING) {
            taskToDisplay = task;
        } else if (dtvTask?.status === ETaskStatus.RUNNING) {
            taskToDisplay = dtvTask;
        } else {
            taskToDisplay = dtvTask || task;
        }

        return taskToDisplay;
    }, [dtvTask, task]);

    const subjectSession = useMemo(() => {
        let inputOrOutput = getTaskInputFromInstanceTasksHelper(taskToDisplay?._id, inputOrOutputId, instanceTasks);
        if (!inputOrOutput) {
            inputOrOutput = getTaskOutputFromInstanceTasksHelper(taskToDisplay?._id, inputOrOutputId, instanceTasks);
        }

        return {
            subject: inputOrOutput?.meta?.subject,
            session: inputOrOutput?.meta?.session,
        };
    }, [taskToDisplay?._id, inputOrOutputId, instanceTasks]);

    const source = dataset?.prov?.task?.name || task?.name;

    return (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ mr: 2, p: 1 }}>
                <TaskStatusIcon status={taskToDisplay?.status} />
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Datatype
                            size="md"
                            displayMode="single-line-all"
                            annotations={[]}
                            name={datatype?.name || ''}
                            datatypeTags={datatypeTags || []}
                            supportsGroupAnalysis={!!datatype?.groupAnalysis}
                            supportsValidation={!!datatype?.validator}
                            useShortName
                        />
                        <Typography variant="body1" sx={{ ml: 2 }}>
                            {subjectSession?.subject}
                            {subjectSession?.session ? `/${subjectSession?.session}` : ''}
                        </Typography>
                    </Box>
                    {onDelete && (
                        <IconButton onClick={() => onDelete(taskDataId)} size="small" sx={{ p: 1 }}>
                            <XIcon color="red" size={20} />
                        </IconButton>
                    )}
                </Box>
                {source && (
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        Source: {source}
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

function AddAppModalSelectInputAutocomplete({
    onUpdateSelectedPlaygroundData,
    input,
    selectedPlaygroundData = [],
    isInvalid = false,
    errorMessage = '',
}: {
    input: IApp['inputs']['0'];
    selectedPlaygroundData: IPlaygroundData[];
    onUpdateSelectedPlaygroundData: (selectedData: IPlaygroundData[]) => void;
    isInvalid?: boolean;
    errorMessage?: string;
}) {
    const instanceTasks = useGetInstanceTasksObj();
    const { data: playgroundData } = useGetPlaygroundData(instanceTasks?.instance._id);
    const compatiblePlaygroundDataForInput = getAllCompatiblePlaygroundDataForAppInput(input, playgroundData ?? []);
    const isMulti = input.multi || false;

    const handleRemoveDataset = (taskDataId: string) => {
        const filtered = selectedPlaygroundData.filter((selected) => selected.taskDataId !== taskDataId);
        onUpdateSelectedPlaygroundData(filtered);
    };

    const availableOptions = useMemo(() => {
        return compatiblePlaygroundDataForInput.filter(
            (taskData) => !selectedPlaygroundData.find((selected) => selected.taskDataId === taskData.taskDataId)
        );
    }, [compatiblePlaygroundDataForInput, selectedPlaygroundData]);

    const handleAutocompleteChange = (_event: React.SyntheticEvent, newValue: IPlaygroundData | null) => {
        if (!newValue) return;

        if (isMulti) {
            onUpdateSelectedPlaygroundData([...selectedPlaygroundData, newValue]);
        } else {
            onUpdateSelectedPlaygroundData([newValue]);
        }
    };

    // Custom filter function for Material-UI Autocomplete
    const filterOptions = (options: IPlaygroundData[], { inputValue }: { inputValue: string }) => {
        const searchTerm = inputValue.toLowerCase();
        return options.filter((option) => {
            const { subject, session, desc, datatypeTags, datatype } = option;
            const stringifiedTags = (datatypeTags || []).reduce((acc, curr) => {
                return `${acc} ${curr}`;
            }, '');
            const searchableText =
                `${subject ?? ''} ${session ?? ''} ${desc ?? ''} ${datatype?.name ?? ''} ${stringifiedTags ?? ''}`.toLowerCase();
            return searchableText.includes(searchTerm);
        });
    };

    return (
        <Box sx={{ mb: 2 }}>
            <FormControl error={isInvalid} fullWidth>
                <Autocomplete
                    clearOnBlur
                    handleHomeEndKeys
                    selectOnFocus
                    clearOnEscape
                    value={null}
                    options={availableOptions}
                    getOptionLabel={(option) => {
                        return `${option.subject}${option.session ? `/${option.session}` : ''}`;
                    }}
                    renderOption={(props, option) => (
                        <li {...props} key={option.taskDataId}>
                            <AddAppModalSelectInputAutocompleteOption {...option} />
                        </li>
                    )}
                    filterOptions={filterOptions}
                    onChange={handleAutocompleteChange}
                    size="small"
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            placeholder={isMulti ? 'select one or more datasets...' : 'select one dataset...'}
                            error={isInvalid}
                            helperText={isInvalid ? errorMessage : ''}
                        />
                    )}
                />
            </FormControl>
            <Box sx={{ mt: 2 }}>
                {selectedPlaygroundData.map((taskData) => (
                    <Card key={taskData.taskDataId} sx={{ mb: 1 }}>
                        <CardContent sx={{ py: 1, px: 2 }}>
                            <AddAppModalSelectInputAutocompleteOption {...taskData} onDelete={handleRemoveDataset} />
                        </CardContent>
                    </Card>
                ))}
            </Box>
        </Box>
    );
}

export default AddAppModalSelectInputAutocomplete;
