import ResolveAmbiguousCasesSubjectSessionGlobalFilter from '@/features/ProjectProcesses/components/ResolveAmbiguousCasesSubjectSessionGlobalFilter';
import { IApp } from '@/models/App.model';
import { Box, Link, Typography } from '@mui/material';
import { FormikHelpers } from 'formik';
import { useCallback } from 'react';
import { IRuleInputControl, IRuleModalConfigureState } from './AddRuleModal.types';
import AddRuleModalConfigureRuleFormComponentsInputMui from './AddRuleModalConfigureRuleFormComponentsInputMui';

function AddRuleModalConfigureRuleFormComponentsInputsMui({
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
        <Box sx={{ height: '100%', overflowY: 'auto' }}>
            <Typography color="primary" sx={{ mt: 4 }}>
                Apply Filters To Select Subjects and/or Sessions
            </Typography>
            <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>
                Use the inputs below to identify subjects and sessions to analyze for this rule. Brainlife will use{' '}
                <Link
                    href="https://en.wikipedia.org/wiki/Regular_expression"
                    target="_blank"
                    sx={{ textDecoration: 'underline' }}
                >
                    regex
                </Link>{' '}
                to select and filter subjects and sessions.
            </Typography>

            <Box mx={1}>
                <ResolveAmbiguousCasesSubjectSessionGlobalFilter
                    subjectFilter={subjectFilter || ''}
                    sessionFilter={sessionFilter || ''}
                    onSubjectFilterChange={updateSubjectFilter}
                    onSessionFilterChange={updateSessionFilter}
                />
            </Box>

            <Typography color="primary" sx={{ mt: 4 }}>
                Configure Inputs
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Brainlife will search each subject/session for the specified inputs below. If a subject/session has
                multiple of the same datatype, you can use the filters below to select the desired data.
            </Typography>
            {inputs.length === 0 && <Typography color="warning.main">This app has no inputs</Typography>}
            {inputs.map(({ input, value }, index) => (
                <AddRuleModalConfigureRuleFormComponentsInputMui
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

export default AddRuleModalConfigureRuleFormComponentsInputsMui;
