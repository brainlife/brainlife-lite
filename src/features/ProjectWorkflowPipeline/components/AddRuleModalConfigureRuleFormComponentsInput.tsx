import Datatype from '@/components/Datatype';
import FilteredSubjectSessionByInputDisplayTable from '@/components/FilteredSubjectSessionByInputDisplayTable';
import InputDebounced from '@/components/InputDebounced';
import { IApp, IDataType } from '@/models/App.model';
import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Box,
    Card,
    CardBody,
    CardHeader,
    Checkbox,
    FormControl,
    FormLabel,
    Heading,
    Tag,
    TagCloseButton,
    TagLabel,
    Text,
} from '@chakra-ui/react';
import { CreatableSelect } from 'chakra-react-select';
import { FormikHelpers } from 'formik';
import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { IRuleInputControl, IRuleModalConfigureState } from './AddRuleModal.types';

function AddRuleModalConfigureRuleFormComponentsInput({
    input,
    value,
    setFieldValue,
    index,
    globalSessionFilter,
    globalSubjectFilter,
}: {
    input: IApp['inputs'][0];
    value: IRuleInputControl;
    index: number;
    setFieldValue: FormikHelpers<IRuleModalConfigureState>['setFieldValue'];
    globalSessionFilter: string | undefined;
    globalSubjectFilter: string | undefined;
}) {
    const datatype = input.datatype as IDataType;
    const { projectId } = useParams<{ projectId: string }>();

    const updateInputSession = useCallback(
        (newVal: string) => {
            if (!input.id) return;
            setFieldValue(`ruleInputSettings.${index}.value.inputSession`, newVal);
        },
        [index, input.id, setFieldValue]
    );

    const updateInputSSubject = useCallback(
        (newVal: string) => {
            if (!input.id) return;
            setFieldValue(`ruleInputSettings.${index}.value.inputSubject`, newVal);
        },
        [index, input.id, setFieldValue]
    );

    return (
        <Card my="4" variant="outline">
            <CardHeader pb="0">
                <Box display="flex" alignItems="center" flexWrap="wrap">
                    <Datatype
                        size="lg"
                        datatypeTags={input.datatype_tags || []}
                        name={datatype.name || ''}
                        supportsJupyterNotebook={datatype.groupAnalysis || false}
                        optional={input.optional}
                    />
                    {value.filterByExtraDatatypeTags.map((tag) => (
                        <Tag
                            key={tag}
                            variant="solid"
                            fontSize="14px"
                            textTransform="uppercase"
                            fontWeight="bold"
                            minH="0"
                            borderRadius="2px"
                            colorScheme="primary"
                            marginRight="2px"
                        >
                            <TagLabel>{tag}</TagLabel>
                            <TagCloseButton
                                width="1rem"
                                height="1rem"
                                onClick={() => {
                                    if (!input.id) return;
                                    setFieldValue(
                                        `ruleInputSettings.${index}.value.filterByExtraDatatypeTags`,
                                        value.filterByExtraDatatypeTags.filter((t) => t !== tag)
                                    );
                                }}
                            />
                        </Tag>
                    ))}
                </Box>
                <Box mt="1">
                    {value.filterByTags.map((tag) => (
                        <Tag
                            key={tag}
                            variant="outline"
                            fontSize="14px"
                            textTransform="uppercase"
                            fontWeight="bold"
                            minH="0"
                            borderRadius="2px"
                            marginRight="4px"
                        >
                            <TagLabel>{tag}</TagLabel>
                            <TagCloseButton
                                width="1.1rem"
                                height="1.1rem"
                                onClick={() => {
                                    if (!input.id) return;
                                    setFieldValue(
                                        `ruleInputSettings.${index}.value.filterByTags`,
                                        value.filterByTags.filter((t) => t !== tag)
                                    );
                                }}
                            />
                        </Tag>
                    ))}
                </Box>
            </CardHeader>
            <CardBody pt="6">
                <Box display="flex" justifyContent="space-between">
                    <Box display="flex" flexDirection="column" w="40%">
                        {input.optional && (
                            <FormControl mb="4" display="flex" alignItems="center">
                                <Checkbox
                                    size="lg"
                                    isChecked={value.includeInput}
                                    onChange={() => {
                                        if (!input.id) return;
                                        const newVal = !value.includeInput;
                                        setFieldValue(`ruleInputSettings.${index}.value`, {
                                            ...value,
                                            includeInput: newVal,
                                            filterByExtraDatatypeTags:
                                                newVal === false ? [] : value.filterByExtraDatatypeTags,
                                            filterByTags: newVal === false ? [] : value.filterByTags,
                                        });
                                    }}
                                />
                                <FormLabel m="0" ml="4">
                                    Use this input
                                </FormLabel>
                            </FormControl>
                        )}
                        {value.includeInput && (
                            <Box my="2">
                                <FormControl my="2">
                                    <Heading fontSize="sm">Add data tag filters</Heading>
                                    <Text fontSize="sm" color="muted" mb="1">
                                        Data tags are tags that are used to describe the data format/type. Tag exclusion
                                        is also supported (<b style={{ margin: '0 1px' }}>!</b>acpc_aligned)
                                    </Text>
                                    <CreatableSelect
                                        placeholder="Add new data tag filter"
                                        onCreateOption={(newVal) => {
                                            if (!input.id) return;
                                            if (value.filterByExtraDatatypeTags.includes(newVal)) return;
                                            setFieldValue(
                                                `ruleInputSettings.${index}.value.filterByExtraDatatypeTags`,
                                                [...value.filterByExtraDatatypeTags, newVal]
                                            );
                                        }}
                                    />
                                </FormControl>

                                <FormControl my="2">
                                    <Heading fontSize="sm">Add tag filters</Heading>
                                    <Text fontSize="sm" color="muted" mb="1">
                                        Tags are added by the user to annotate the data. Tag exclusion is also supported
                                        (<b style={{ margin: '0 1px' }}>!</b>9/24/2024)
                                    </Text>
                                    <CreatableSelect
                                        placeholder="Add new tag filter"
                                        onCreateOption={(newVal) => {
                                            if (!input.id) return;
                                            if (value.filterByTags.includes(newVal)) return;
                                            setFieldValue(`ruleInputSettings.${index}.value.filterByTags`, [
                                                ...value.filterByTags,
                                                newVal,
                                            ]);
                                        }}
                                    />
                                </FormControl>

                                <Card mt="4" boxShadow="none">
                                    <Accordion borderColor="transparent" allowToggle>
                                        <AccordionItem>
                                            <AccordionButton>
                                                <Box flexGrow={1} py="1">
                                                    <Heading size="sm" textAlign="start">
                                                        Advanced settings
                                                    </Heading>
                                                </Box>
                                                <AccordionIcon />
                                            </AccordionButton>
                                            <AccordionPanel>
                                                <FormControl my="2">
                                                    <Heading fontSize="sm">Override Subject</Heading>
                                                    <Text fontSize="sm" color="muted" mb="1">
                                                        Instead of running an app on each subject, the specified subject
                                                        will be used
                                                    </Text>
                                                    <InputDebounced
                                                        placeholder="^100 will submit apps for all subjects that start with 100"
                                                        value={value.inputSubject || undefined}
                                                        onDebouncedChange={updateInputSSubject}
                                                    />
                                                </FormControl>
                                                <FormControl my="2">
                                                    <Heading fontSize="sm">Override Session</Heading>
                                                    <Text fontSize="sm" color="muted" mb="1">
                                                        Instead of running an app on each session, the specified session
                                                        will be used
                                                    </Text>
                                                    <InputDebounced
                                                        placeholder="02 will submit apps for all sessions that contain 02"
                                                        value={value.inputSession}
                                                        onDebouncedChange={updateInputSession}
                                                    />
                                                </FormControl>
                                            </AccordionPanel>
                                        </AccordionItem>
                                    </Accordion>
                                </Card>
                            </Box>
                        )}
                    </Box>
                    <Box display="flex" flexDirection="column" w="55%">
                        {value.includeInput && projectId && (
                            <>
                                <Text color="muted" fontSize="sm">
                                    Use this table to visualize your filters
                                </Text>
                                <FilteredSubjectSessionByInputDisplayTable
                                    projectId={projectId}
                                    input={{
                                        datatypeId: (input?.datatype as IDataType)?._id || '',
                                        datatypeTags: input.datatype_tags || [],
                                    }}
                                    datatypeTagFilters={value.filterByExtraDatatypeTags}
                                    globalSessionFilter={globalSessionFilter}
                                    globalSubjectFilter={globalSubjectFilter}
                                    tagFilters={value.filterByTags}
                                    inputSession={value.inputSession || undefined}
                                    inputSubject={value.inputSubject || undefined}
                                />
                            </>
                        )}
                    </Box>
                </Box>
            </CardBody>
        </Card>
    );
}

export default AddRuleModalConfigureRuleFormComponentsInput;
