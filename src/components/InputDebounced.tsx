import { Input, InputProps } from '@chakra-ui/react';
import { useEffect, useState } from 'react';

/**
 * NOTE: The onDebouncedChange callback handler must be wrapped in a useCallback in order to avoid infinite rerenders
 */
function InputDebounced({
    onDebouncedChange,
    value,
    ...inputProps
}: InputProps & { onDebouncedChange: (val: string) => void }) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    const [lastEmittedValue, setLastEmittedValue] = useState(value);

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (debouncedValue === lastEmittedValue) return;

            onDebouncedChange(debouncedValue?.toString() || '');
            setLastEmittedValue(debouncedValue?.toString() || '');
        }, 500);

        return () => {
            clearTimeout(timeout);
        };
    }, [onDebouncedChange, debouncedValue, lastEmittedValue]);

    return <Input {...inputProps} value={debouncedValue} onChange={(e) => setDebouncedValue(e.target.value)} />;
}

export default InputDebounced;
