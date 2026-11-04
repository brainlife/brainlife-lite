import { Box, TextField } from '@mui/material';
import { IBLEditableInput } from './BLEditable.models';

function BLEditableTextInput({
    onChange,
    onSubmit,
    value,
    isTextArea = false,
    isValid = true,
    errorMessage = '',
    placeholder = '',
    textAreaRows,
}: IBLEditableInput<string>) {
    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        onChange(event.target.value);
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit();
    };

    return (
        <Box component="form" onSubmit={handleSubmit} sx={{ mr: 1 }}>
            <TextField
                fullWidth
                size="small"
                autoFocus
                placeholder={placeholder}
                value={value}
                onChange={handleChange}
                multiline={isTextArea}
                minRows={isTextArea ? textAreaRows : undefined}
                error={!isValid}
                helperText={!isValid ? errorMessage : undefined}
            />
        </Box>
    );
}

export default BLEditableTextInput;
