import { Input, InputProps } from '@chakra-ui/react';
import { useEffect, useState } from 'react';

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
