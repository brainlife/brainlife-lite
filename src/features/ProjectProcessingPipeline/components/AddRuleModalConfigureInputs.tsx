import AddRuleModalGlobalSubjectSessionFilter from '@/features/ProjectProcessingPipeline/components/AddRuleModalGlobalSubjectSessionFilter';
import { Box, Divider, Link, Stack, Typography } from '@mui/material';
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
        <Stack spacing={5} sx={{ px: 2 }}>
            <Box>
                <Typography variant="body1" color="primary" sx={{ fontWeight: 600 }}>
                    Subject & session filters
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Identify which subjects and sessions this automation should analyze. Brainlife uses{' '}
                    <Link
                        href="https://en.wikipedia.org/wiki/Regular_expression"
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ textDecoration: 'underline' }}
                    >
                        regex
                    </Link>{' '}
                    to match subjects and sessions.
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <AddRuleModalGlobalSubjectSessionFilter
                    subjectFilter={values.globalInputSubjectFilter || ''}
                    sessionFilter={values.globalInputSessionFilter || ''}
                    onSubjectFilterChange={updateSubjectFilter}
                    onSessionFilterChange={updateSessionFilter}
                />
            </Box>

            <Box>
                <Typography variant="body1" color="primary" sx={{ fontWeight: 600 }}>
                    Configure inputs
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Brainlife searches each included subject/session for the inputs below. When multiple datasets of the
                    same datatype exist, use filters to select the intended data.
                </Typography>
                <Divider sx={{ mb: 2 }} />
                {values.ruleInputSettings.length === 0 ? (
                    <Typography color="warning.main" variant="body2">
                        This app has no inputs
                    </Typography>
                ) : (
                    values.ruleInputSettings.map(({ input, value }, index) => (
                        <AddRuleModalConfigureInput
                            key={input.id}
                            index={index}
                            input={input}
                            value={value}
                            globalSubjectFilter={values.globalInputSubjectFilter}
                            globalSessionFilter={values.globalInputSessionFilter}
                            setFieldValue={setFieldValue}
                        />
                    ))
                )}
            </Box>
        </Stack>
    );
}

export default AddRuleModalConfigureInputs;
