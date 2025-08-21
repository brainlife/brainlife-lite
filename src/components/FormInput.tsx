import { Button, FormControl, FormHelperText, OutlinedInput, OutlinedInputProps } from '@mui/material';
import LoadingButton from './LoadingButton';

function FormInput({
    isError,
    value,
    onChange,
    disabled,
    onCancel,
    onSave,
    isLoading,
    errorMessage = 'Invalid',
    placeholder = '',
    outlinedInputProps = {},
}: {
    isError?: boolean;
    value?: string;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    disabled?: boolean;
    onCancel?: (event: React.MouseEvent) => void;
    onSave?: (event: React.MouseEvent) => void;
    isLoading?: boolean;
    errorMessage?: string;
    placeholder?: string;
} & { outlinedInputProps?: OutlinedInputProps }) {
    return (
        <FormControl error={isError} fullWidth>
            <OutlinedInput
                size="small"
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                endAdornment={
                    <>
                        <LoadingButton
                            disableElevation
                            disabled={disabled}
                            onClick={onSave}
                            color="info"
                            size="small"
                            isLoading={isLoading}
                        >
                            Save
                        </LoadingButton>
                        <Button onClick={onCancel} disabled={disabled} size="small" color="error">
                            Cancel
                        </Button>
                    </>
                }
                {...outlinedInputProps}
            />
            {isError && <FormHelperText>{errorMessage}</FormHelperText>}
        </FormControl>
    );
}

export default FormInput;
