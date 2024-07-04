import { Input, InputProps } from '@chakra-ui/react';
import { useEffect, useState } from 'react';

let debounce: NodeJS.Timeout;

function InputDebounced({
    onDebouncedChange,
    ...inputProps
}: InputProps & { onDebouncedChange: (val: string) => void }) {
    const [value, setValue] = useState('');

    useEffect(() => {
        debounce = setTimeout(() => {
            onDebouncedChange(value);
        }, 500);

        return () => {
            clearTimeout(debounce);
        };
    }, [onDebouncedChange, value]);

    return <Input {...inputProps} value={value} onChange={(e) => setValue(e.target.value)} />;
}

export default InputDebounced;
