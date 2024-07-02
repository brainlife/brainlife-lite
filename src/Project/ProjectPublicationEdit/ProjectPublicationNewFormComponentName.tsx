import { FormControl, Input, FormErrorMessage, Heading } from '@chakra-ui/react';
import { ChangeEvent, FocusEvent, memo } from 'react';

function ProjectPublicationNewFormComponentName({
    value,
    onChange,
    onBlur,
    isInvalid,
    errorMessage = '',
}: {
    value: string;
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
    onBlur: (event: FocusEvent<HTMLInputElement>) => void;
    isInvalid: boolean;
    errorMessage?: string;
}) {
    return (
        <FormControl isInvalid={isInvalid}>
            <Heading size="sm" color="primary.400" mb="2">
                Name <span style={{ color: 'red' }}>*</span>
            </Heading>
            <Input
                required
                name="name"
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                placeholder="my publication name"
            />
            {errorMessage && <FormErrorMessage>{errorMessage}</FormErrorMessage>}
        </FormControl>
    );
}

const Memoized = memo(ProjectPublicationNewFormComponentName);

export default Memoized;
