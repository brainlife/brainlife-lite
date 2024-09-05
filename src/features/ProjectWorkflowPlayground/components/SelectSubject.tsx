import { IAutocompleteBaseOption } from '@/components/Autocomplete/Autocomplete.types';
import AutocompleteSingle from '@/components/Autocomplete/AutocompleteSingle';
import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { Box, Text } from '@chakra-ui/react';
import { createFilter, GroupBase, OptionProps, SingleValue } from 'chakra-react-select';
import { useMemo } from 'react';
import { useGetTasksForAppIdentifier } from '../store/Playground.store';
import TaskStatus from '../../../components/TaskStatus';

function AutocompleteOption({
    innerProps,
    innerRef,
    data,
    selectOption,
}: OptionProps<IAutocompleteBaseOption<IFlowchartTask>, false, GroupBase<IAutocompleteBaseOption<IFlowchartTask>>>) {
    const task = data.value;

    const subject = task.config?._rule?.subject;
    const session = task.config?._rule?.session;
    return (
        <Box
            ref={innerRef}
            {...innerProps}
            _hover={{ bgColor: 'primary.50', cursor: 'pointer' }}
            p="2"
            onClick={() => {
                selectOption(data);
            }}
        >
            <Box display="flex">
                <Text fontSize="sm">
                    Subject:{' '}
                    <span style={{ color: subject ? 'initial' : 'orange', fontWeight: subject ? 'bold' : 'initial' }}>
                        {subject || 'no subject'}
                    </span>
                </Text>
                <Text ml="2" fontSize="sm">
                    Session: <span style={{ color: session ? 'initial' : 'orange' }}>{session || 'no session'}</span>
                </Text>
            </Box>
            <Box>
                <TaskStatus boxProps={{ px: '2', py: 0 }} showDetails={false} showActions={false} task={task} />
            </Box>
        </Box>
    );
}

const filterConfig = {
    ignoreCase: true,
    ignoreAccents: true,
    stringify: (option: { label: string; value: any; data: any }) => {
        const { name, config } = option.value as IFlowchartTask;
        // formatting doesn't matter here: we only weant to show the strings that are rendered in the output so that they can be searched
        return `${config?._rule?.subject ?? ''} ${config?._rule?.session ?? ''} ${name ?? ''}`;
    },
    trim: true,
};

function SelectSubject({
    identifier,
    selectedTask,
    onChange,
}: {
    identifier: string;
    selectedTask: IFlowchartTask;
    onChange: (task: IFlowchartTask) => void;
}) {
    const tasks = useGetTasksForAppIdentifier(identifier);

    const handleChange = (newValue: SingleValue<IAutocompleteBaseOption<IFlowchartTask>>) => {
        if (!newValue?.value) return;
        onChange(newValue.value);
    };

    const options = useMemo(() => {
        return tasks.map((task) => ({
            label: task?.config?._rule?.subject || '',
            value: task,
        }));
    }, [tasks]);

    console.log({ selectedTask });

    const mappedSelectedOption = useMemo(() => {
        const subject = selectedTask?.config?._rule?.subject;
        const session = selectedTask?.config?._rule?.session;
        let label = `${subject ?? ''}${session ? ` / ${session}` : ''}`;
        if (label.trim() === '') label = selectedTask.
        return {
            label: `${subject ?? ''}${session ? ` / ${session}` : ''}`,
            value: selectedTask,
        };
    }, [selectedTask]);

    return (
        <Box color="black">
            <AutocompleteSingle
                components={{
                    Option: AutocompleteOption,
                }}
                options={options}
                filterOption={createFilter(filterConfig)}
                selectedOption={mappedSelectedOption}
                onChange={handleChange}
            />
        </Box>
    );
}

export default SelectSubject;
