import ResolveAmbiguousCasesSubjectSessionFilter from '@/features/ProjectProcessingSummary/components/ResolveAmbiguousCasesSubjectSessionFilter';
import { Box, Link, Typography } from '@mui/material';
import { FormikProps } from 'formik';
import { useCallback } from 'react';
import { IRuleModalConfigureState } from './AddRuleModal.types';
import AddRuleModalConfigureInput from './AddRuleModalConfigureInput';

function AddRuleModalConfigureInputs({ values, setFieldValue }: FormikProps<IRuleModalConfigureState>) {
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
            <Typography color="primary">Apply Filters To Select Subjects and/or Sessions</Typography>
            <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>
                Use the inputs below to identify subjects and sessions to analyze for this automation. Brainlife will
                use{' '}
                <Link
                    href="https://en.wikipedia.org/wiki/Regular_expression"
                    target="_blank"
                    sx={{ textDecoration: 'underline' }}
                >
                    regex
                </Link>{' '}
                to select and filter subjects and sessions.
            </Typography>

            <Box>
                <ResolveAmbiguousCasesSubjectSessionFilter
                    subjectFilter={values.globalInputSubjectFilter || ''}
                    sessionFilter={values.globalInputSessionFilter || ''}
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
            {values.ruleInputSettings.length === 0 && (
                <Typography color="warning.main">This app has no inputs</Typography>
            )}
            {values.ruleInputSettings.map(({ input, value }, index) => (
                <AddRuleModalConfigureInput
                    key={input.id}
                    index={index}
                    input={input}
                    value={value}
                    globalSubjectFilter={values.globalInputSubjectFilter}
                    globalSessionFilter={values.globalInputSessionFilter}
                    setFieldValue={setFieldValue}
                />
            ))}
        </Box>
    );
}

export default AddRuleModalConfigureInputs;
