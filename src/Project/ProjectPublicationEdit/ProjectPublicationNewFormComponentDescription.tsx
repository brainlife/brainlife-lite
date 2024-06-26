import { FormControl, FormErrorMessage, Heading, Input } from '@chakra-ui/react';
import { ChangeEvent, FocusEvent, memo } from 'react';

function ProjectPublicationNewFormComponentDescription({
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
                Description <span style={{ color: 'red' }}>*</span>
            </Heading>
            <Input
                name="desc"
                required
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                placeholder="my publication description"
            />
            {errorMessage && <FormErrorMessage>{errorMessage}</FormErrorMessage>}
        </FormControl>
    );
}

const Memoized = memo(ProjectPublicationNewFormComponentDescription);

export default Memoized;
