import { Box, FormControl, FormHelperText, Input, InputProps, Textarea, TextareaProps } from '@chakra-ui/react';
import { IBLEditableInput } from './BLEditable.models';

function BLEditableTextInput({
    onChange,
    onSubmit,
    value,
    inputProps,
    isTextArea = false,
    isValid = true,
    errorMessage = '',
    placeholder = '',
    textAreaRows,
}: IBLEditableInput<string>) {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        onChange(e.target.value);
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSubmit();
    };

    return (
        <Box mr="4">
            <form onSubmit={handleSubmit}>
                {isTextArea ? (
                    <FormControl isInvalid={!isValid} bgColor="currBgColor">
                        <Textarea
                            {...(inputProps as TextareaProps)}
                            placeholder={placeholder}
                            rows={textAreaRows}
                            autoFocus
                            value={value}
                            onChange={handleChange}
                        />
                        {errorMessage && <FormHelperText color="error">{errorMessage}</FormHelperText>}
                    </FormControl>
                ) : (
                    <FormControl isInvalid={!isValid} bgColor="currBgColor">
                        <Input
                            {...(inputProps as InputProps)}
                            placeholder={placeholder}
                            height="32px"
                            autoFocus
                            value={value}
                            onChange={handleChange}
                        />
                        {errorMessage && <FormHelperText color="error">{errorMessage}</FormHelperText>}
                    </FormControl>
                )}
            </form>
        </Box>
    );
}

export default BLEditableTextInput;
