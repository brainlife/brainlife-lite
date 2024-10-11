import FilteredSubjectSessionGlobalDisplayTable from '@/components/FilteredSubjectSessionGlobalDisplayTable';
import InputDebounced from '@/components/InputDebounced';
import { IApp } from '@/models/App.model';
import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Box,
    Card,
    FormControl,
    Heading,
    Text,
} from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import { IRuleInputControl, IRuleModalConfigureState } from './AddRuleModal.types';
import AddRuleModalConfigureRuleFormComponentsInput from './AddRuleModalConfigureRuleFormComponentsInput';
import { FormikHelpers } from 'formik';
import { useCallback } from 'react';

function AddRuleModalConfigureRuleFormComponentsInputs({
    inputs,
    sessionFilter,
    subjectFilter,
    setFieldValue,
}: {
    inputs: { value: IRuleInputControl; input: IApp['inputs'][0] }[];
    setFieldValue: FormikHelpers<IRuleModalConfigureState>['setFieldValue'];
    sessionFilter?: string;
    subjectFilter?: string;
}) {
    const { projectId } = useParams<{ projectId: string }>();

    const updateSubjectFilter = useCallback(
        (newValue: string) => {
            setFieldValue('globalInputSubjectFilter', newValue);
        },
        [setFieldValue]
    );
    const updateSessionFilter = useCallback(
        (newValue: string) => {
            setFieldValue('globalInputSessionFilter', newValue);
        },
        [setFieldValue]
    );

    return (
        <Box>
            <Card p="0" variant="outline">
                <Accordion allowToggle borderColor="transparent">
                    <AccordionItem>
                        <AccordionButton>
                            <Box display="flex" flexDirection="column" textAlign="left" flexGrow="1">
                                <Heading mb="1" size="sm">
                                    Rule Subject/Session Filters
                                </Heading>
                                <Text color="muted" fontSize="sm">
                                    Apply regex filters to the data to include orexclude certain subjects and/or
                                    sessions. Leave this blank to process all subjects and sessions.
                                </Text>
                            </Box>
                            <AccordionIcon />
                        </AccordionButton>
                        <AccordionPanel>
                            <Box display="flex" justifyContent="space-between" my="2">
                                <Box width="40%" display="flex" flexDirection="column" minH="240px">
                                    <FormControl>
                                        <Heading size="xs" mb="1">
                                            Subject Filter Regex
                                        </Heading>
                                        <InputDebounced
                                            size="sm"
                                            mb="4"
                                            value={subjectFilter}
                                            onDebouncedChange={updateSubjectFilter}
                                            placeholder="^100 will submit apps for all subjects that start with 100"
                                        />
                                    </FormControl>
                                    <FormControl>
                                        <Heading size="xs" mb="1">
                                            Session Filter Regex
                                        </Heading>
                                        <InputDebounced
                                            size="sm"
                                            value={sessionFilter}
                                            onDebouncedChange={updateSessionFilter}
                                            placeholder="02 will submit apps for all sessions that contain 02"
                                        />
                                    </FormControl>
                                </Box>
                                <Box width="55%" display="flex" flexDirection="column">
                                    <FilteredSubjectSessionGlobalDisplayTable
                                        projectId={projectId || ''}
                                        subjectFilterRegex={subjectFilter}
                                        sessionFilterRegex={sessionFilter}
                                    />
                                </Box>
                            </Box>
                        </AccordionPanel>
                    </AccordionItem>
                </Accordion>
            </Card>

            {inputs.length === 0 && <Text color="warning">This app has no inputs</Text>}
            {inputs.map(({ input, value }, index) => (
                <AddRuleModalConfigureRuleFormComponentsInput
                    key={input.id}
                    index={index}
                    input={input}
                    value={value}
                    globalSessionFilter={sessionFilter}
                    globalSubjectFilter={subjectFilter}
                    setFieldValue={setFieldValue}
                />
            ))}
        </Box>
    );
}

export default AddRuleModalConfigureRuleFormComponentsInputs;
