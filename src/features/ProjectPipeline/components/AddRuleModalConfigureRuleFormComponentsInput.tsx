import DatatypeChakra from '@/components/DatatypeChakra';
import DeletableDatasetTag from '@/components/DeletableDatasetTag';
import FilteredSubjectSessionByInputDisplayTable from '@/components/FilteredSubjectSessionByInputDisplayTableChakra';
import { IApp, IDataType } from '@/models/App.model';
import {
    Box,
    Card,
    CardBody,
    CardHeader,
    Checkbox,
    FormControl,
    FormLabel,
    Heading,
    Input,
    Tag,
    TagCloseButton,
    TagLabel,
    Text,
} from '@chakra-ui/react';
import { CreatableSelect } from 'chakra-react-select';
import { FormikHelpers } from 'formik';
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

    // not sure if we want the input session option
    // const updateInputSession = useCallback(
    //     (newVal: string) => {
    //         if (!input.id) return;
    //         setFieldValue(`ruleInputSettings.${index}.value.inputSession`, newVal);
    //     },
    //     [index, input.id, setFieldValue]
    // );

    // not sure if we want the input subject option
    // const updateInputSSubject = useCallback(
    //     (newVal: string) => {
    //         if (!input.id) return;
    //         setFieldValue(`ruleInputSettings.${index}.value.inputSubject`, newVal);
    //     },
    //     [index, input.id, setFieldValue]
    // );

    return (
        <Card my="4" variant="outline">
            <CardHeader pb="0">
                <Box display="flex" alignItems="center" flexWrap="wrap">
                    <DatatypeChakra
                        size="lg"
                        skipped={input.optional && !value.includeInput}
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
                            marginRight="4px"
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
                    {value.filterByTags.map((tag) => (
                        <DeletableDatasetTag
                            key={tag}
                            tagCloseButtonProps={{
                                onClick: () => {
                                    if (!input.id) return;
                                    setFieldValue(
                                        `ruleInputSettings.${index}.value.filterByTags`,
                                        value.filterByTags.filter((t) => t !== tag)
                                    );
                                },
                            }}
                        >
                            {tag}
                        </DeletableDatasetTag>
                    ))}
                </Box>
            </CardHeader>
            <CardBody pt="0" sx={{ containerType: 'inline-size' }}>
                <Box
                    display="flex"
                    justifyContent="space-between"
                    sx={{
                        '@container (min-width: 0px)': {
                            '&': { flexDirection: 'column' },
                        },
                        '@container (min-width: 900px)': {
                            '&': { flexDirection: 'row' },
                        },
                    }}
                >
                    <Box
                        display="flex"
                        flexDirection="column"
                        sx={{
                            '@container (min-width: 0px)': {
                                '&': { width: '100%' },
                            },
                            '@container (min-width: 900px)': {
                                '&': { width: '40%' },
                            },
                        }}
                    >
                        {input.optional && (
                            <FormControl my="4" display="flex" alignItems="center">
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
                                <FormLabel my="0" ml="4">
                                    Use this input
                                </FormLabel>
                            </FormControl>
                        )}
                        {value.includeInput && (
                            <Box my="2">
                                {input.multi && (
                                    <FormControl my="2">
                                        <Heading fontSize="sm">Input</Heading>
                                        <Text color="muted" fontSize="sm">
                                            This input can take multiple datasets. Enter the number of the expected
                                            number of datasets for each subject/session
                                        </Text>
                                        <Input
                                            placeholder="Number of inputs"
                                            size="sm"
                                            type="number"
                                            value={value.inputMultiCount}
                                            onChange={(e) => {
                                                const newVal = e.target.value;
                                                const num = parseInt(newVal);
                                                if (!input.id) return;
                                                setFieldValue(`ruleInputSettings.${index}.value.inputMultiCount`, num);
                                            }}
                                        />
                                    </FormControl>
                                )}

                                <Box
                                    display="flex"
                                    flexDirection={{ base: 'row', md: 'column' }}
                                    alignItems="center"
                                    gap={{ base: '4', md: '0' }}
                                >
                                    <FormControl my="2">
                                        <Heading fontSize="sm">Datatype Tag Filters</Heading>
                                        <Text fontSize="xs" color="muted" mb="1">
                                            Data tags are used to describe the format and type of the data. Exclusion is
                                            also supported (<b style={{ margin: '0 1px' }}>!</b>acpc_aligned)
                                        </Text>
                                        <CreatableSelect
                                            size="sm"
                                            placeholder="Add new datatype tag filter"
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
                                        <Heading fontSize="sm">Annotation filters</Heading>
                                        <Text fontSize="xs" color="muted" mb="1">
                                            Annotations are used to describe the data and is added by the user.
                                            Annotation exclusion is also supported (<b style={{ margin: '0 1px' }}>!</b>
                                            9/24/2024)
                                        </Text>
                                        <CreatableSelect
                                            size="sm"
                                            placeholder="Add new annotation filter"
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
                                </Box>

                                {/* not sure if we want the input session/subject option...omit for now */}
                                {/* <Card mt="4" boxShadow="none">
                                    <Accordion borderColor="transparent" allowToggle>
                                        <AccordionItem>
                                            <AccordionButton p="1" pl="4">
                                                <Box flexGrow={1}>
                                                    <Heading size="xs" textAlign="start">
                                                        Advanced settings
                                                    </Heading>
                                                </Box>
                                                <AccordionIcon />
                                            </AccordionButton>
                                            <AccordionPanel>
                                                <FormControl my="2">
                                                    <Heading fontSize="sm">Override Subject</Heading>
                                                    <Text fontSize="xs" color="muted" mb="1">
                                                        Instead of running an app on each subject, the specified subject
                                                        will be used
                                                    </Text>
                                                    <InputDebounced
                                                        size="sm"
                                                        placeholder="^100 will submit apps for all subjects that start with 100"
                                                        value={value.inputSubject || undefined}
                                                        onDebouncedChange={updateInputSSubject}
                                                    />
                                                </FormControl>
                                                <FormControl my="2">
                                                    <Heading fontSize="sm">Override Session</Heading>
                                                    <Text fontSize="xs" color="muted" mb="1">
                                                        Instead of running an app on each session, the specified session
                                                        will be used
                                                    </Text>
                                                    <InputDebounced
                                                        size="sm"
                                                        placeholder="02 will submit apps for all sessions that contain 02"
                                                        value={value.inputSession}
                                                        onDebouncedChange={updateInputSession}
                                                    />
                                                </FormControl>
                                            </AccordionPanel>
                                        </AccordionItem>
                                    </Accordion>
                                </Card> */}
                            </Box>
                        )}
                    </Box>
                    <Box
                        display="flex"
                        flexDirection="column"
                        style={{ scrollbarColor: 'initial' }}
                        sx={{
                            '@container (min-width: 0px)': {
                                '&': { width: '100%', minH: value.includeInput ? '250px' : '' },
                            },
                            '@container (min-width: 900px)': {
                                '&': { width: '55%' },
                            },
                        }}
                    >
                        {value.includeInput && projectId && (
                            <FilteredSubjectSessionByInputDisplayTable
                                projectId={projectId}
                                input={{
                                    datatypeId: (input?.datatype as IDataType)?._id || '',
                                    datatypeTags: input.datatype_tags || [],
                                    isMulti: input.multi || false,
                                }}
                                datatypeTagFilters={value.filterByExtraDatatypeTags}
                                globalSessionFilter={globalSessionFilter}
                                globalSubjectFilter={globalSubjectFilter}
                                tagFilters={value.filterByTags}
                                inputSession={value.inputSession || undefined}
                                inputSubject={value.inputSubject || undefined}
                            />
                        )}
                    </Box>
                </Box>
            </CardBody>
        </Card>
    );
}

export default AddRuleModalConfigureRuleFormComponentsInput;
