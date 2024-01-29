import { Input } from '@chakra-ui/react';
import { ChangeEvent, useEffect, useState } from 'react';

function Searchbar({ onSearchText, placeholder }: { placeholder: string; onSearchText: (text: string) => void }) {
    const [searchedText, setSearchedText] = useState('');

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        setSearchedText(event.target.value);
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            onSearchText(searchedText);
        }, 400);

        return () => {
            clearTimeout(timeout);
        };
    }, [onSearchText, searchedText]);

    return (
        <Input
            value={searchedText}
            onChange={handleChange}
            variant="outline"
            focusBorderColor="green.700"
            size="lg"
            mb={8}
            mt={1}
            placeholder={placeholder}
        />
    );
}

export default Searchbar;
