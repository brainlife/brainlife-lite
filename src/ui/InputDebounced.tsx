import { TextField, TextFieldProps } from '@mui/material';
import { useCallback, useEffect, useRef, useState } from 'react';

interface InputDebouncedMuiProps extends Omit<TextFieldProps, 'onChange' | 'value'> {
    value: string;
    onDebouncedChange: (value: string) => void;
    debounceMs?: number;
}

function InputDebounced({ value, onDebouncedChange, debounceMs = 500, ...textFieldProps }: InputDebouncedMuiProps) {
    const [internalValue, setInternalValue] = useState(value);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const lastEmittedValueRef = useRef(value);
    const [syncedValue, setSyncedValue] = useState(value);

    if (value !== syncedValue) {
        setSyncedValue(value);
        setInternalValue(value);
        lastEmittedValueRef.current = value;
    }

    // Clear timeout on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    const handleChange = useCallback(
        (event: React.ChangeEvent<HTMLInputElement>) => {
            const newValue = event.target.value;
            setInternalValue(newValue);

            // Clear existing timeout
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }

            // Set new timeout
            timeoutRef.current = setTimeout(() => {
                // Only emit if value has actually changed
                if (newValue !== lastEmittedValueRef.current) {
                    onDebouncedChange(newValue);
                    lastEmittedValueRef.current = newValue;
                }
                timeoutRef.current = null;
            }, debounceMs);
        },
        [onDebouncedChange, debounceMs]
    );

    return <TextField {...textFieldProps} value={internalValue} onChange={handleChange} />;
}

export default InputDebounced;
