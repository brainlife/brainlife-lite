import { Input, InputProps } from '@chakra-ui/react';
import { useEffect, useState } from 'react';

/**
 * NOTE: The onDebouncedChange callback handler must be wrapped in a useCallback in order to avoid infinite rerenders
 */
function InputDebouncedChakra({
    onDebouncedChange,
    value,
    ...inputProps
}: InputProps & { onDebouncedChange: (val: string) => void }) {
    // Always coerce to a string so the underlying <input> is controlled from the
    // first render. Passing `undefined` here makes Chakra/React treat it as an
    // uncontrolled input and then warn the moment the user types.
    const initial = value !== undefined && value !== null ? value.toString() : '';
    const [debouncedValue, setDebouncedValue] = useState<string>(initial);
    const [lastEmittedValue, setLastEmittedValue] = useState<string>(initial);

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (debouncedValue === lastEmittedValue) return;

            onDebouncedChange(debouncedValue);
            setLastEmittedValue(debouncedValue);
        }, 200);

        return () => {
            clearTimeout(timeout);
        };
    }, [onDebouncedChange, debouncedValue, lastEmittedValue]);

    return <Input {...inputProps} value={debouncedValue} onChange={(e) => setDebouncedValue(e.target.value)} />;
}

export default InputDebouncedChakra;
