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

    const subjectSessionList = useMemo(() => {
        if (task.config?._rule) {
            const subject = task.config?._rule?.subject;
            const session = task.config?._rule?.session;
            return [{ subject: subject, session: session }];
        } else {
            return (task.config?._inputs || []).map((input) => ({
                subject: input?.meta?.subject,
                session: input?.meta?.session,
            }));
        }
    }, [task.config?._inputs, task.config?._rule]);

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
            {subjectSessionList.map(({ subject, session }, index) => (
                <Box display="flex" key={index}>
                    <Text fontSize="sm">
                        Subject:{' '}
                        <span
                            style={{ color: subject ? 'initial' : 'orange', fontWeight: subject ? 'bold' : 'initial' }}
                        >
                            {subject || 'no subject'}
                        </span>
                    </Text>
                    <Text ml="2" fontSize="sm">
                        Session:{' '}
                        <span style={{ color: session ? 'initial' : 'orange' }}>{session || 'no session'}</span>
                    </Text>
                </Box>
            ))}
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
        // formatting doesn't matter here: we only want to show the strings that are rendered in the output so that they can be searched
        return `${config?._rule?.subject ?? ''} ${config?._rule?.session ?? ''} ${name ?? ''}`;
    },
    trim: true,
};

function SelectTask({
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

    const mappedSelectedOption = useMemo(() => {
        let selectedOptionString = '';
        if (selectedTask.config?._rule) {
            const subject = selectedTask?.config?._rule?.subject || 'No subject';
            const session = selectedTask?.config?._rule?.session || 'No session';
            selectedOptionString = `Subject: ${subject} / Session: ${session}`;
        } else {
            const reducedString = (selectedTask.config?._inputs || []).reduce((acc, curr) => {
                const subjectString = curr.meta?.subject ? `${curr.meta.subject}` : 'No Subject';
                const sessionString = curr.meta?.session ? `${curr.meta.session}` : 'No Session';
                return `${acc}Subject: ${subjectString} / Session: ${sessionString}, `;
            }, '');
            selectedOptionString = reducedString.slice(0, reducedString.length - 2);
        }
        return {
            label: selectedOptionString,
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

export default SelectTask;
