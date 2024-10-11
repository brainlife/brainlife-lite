import { Input, InputProps } from '@chakra-ui/react';
import { useEffect, useState } from 'react';

/**
 * NOTE: The onDebouncedChange callback handler must be wrapped in a useCallback in order to avoid infinite rerenders
 */
function InputDebounced({
    onDebouncedChange,
    ...inputProps
}: InputProps & { onDebouncedChange: (val: string) => void }) {
    const [value, setValue] = useState('');

    useEffect(() => {
        const timeout = setTimeout(() => {
            onDebouncedChange(value);
        }, 500);

        return () => {
            clearTimeout(timeout);
        };
    }, [onDebouncedChange, value]);

    return <Input {...inputProps} value={value} onChange={(e) => setValue(e.target.value)} />;
}

export default InputDebounced;
