import { Box, Typography } from '@mui/material';
import { FormikProps } from 'formik';
import { useCallback } from 'react';
import { IAddAppModalConfigureState } from './AddAppModal.types';
import AddAppModalSelectInput from './AddAppModalSelectInput';
import { IPlaygroundData } from '../hooks/useGetPlaygroundData';

function AddAppModalSelectInputs({ values, errors, setFieldValue }: FormikProps<IAddAppModalConfigureState>) {
    const updateInputConfiguration = useCallback(
        (inputId: string, selectedTaskData: IPlaygroundData[]) => {
            const update = [...values.inputsConfig];
            const foundIndex = update.findIndex(({ input }) => input.id === inputId);
            if (foundIndex < 0) return;

            update[foundIndex] = {
                ...update[foundIndex],
                selectedPlaygroundData: selectedTaskData,
            };

            setFieldValue('inputsConfig', update);
        },
        [setFieldValue, values.inputsConfig]
    );

    return (
        <Box>
            <Typography variant="h6" color="primary" sx={{ mb: 2 }}>
                Select Inputs
            </Typography>
            <Box>
                {values.inputsConfig.length === 0 && (
                    <Typography color="warning.main" variant="body2">
                        This app does not take any inputs
                    </Typography>
                )}
                {values.inputsConfig.map((inputConfigObj, index) => {
                    const error = errors.inputsConfig?.[index] as string | undefined;
                    return (
                        <AddAppModalSelectInput
                            key={inputConfigObj?.input?._id}
                            onUpdateInputConfiguration={updateInputConfiguration}
                            inputConfig={inputConfigObj}
                            isInvalid={!!error}
                            errorMessage={error || ''}
                        />
                    );
                })}
            </Box>
        </Box>
    );
}

export default AddAppModalSelectInputs;
