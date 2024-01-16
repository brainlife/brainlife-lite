import { Input } from '@chakra-ui/react';
import { ChangeEvent, useEffect, useState } from 'react';

function Searchbar({ onSearchText }: { onSearchText: (text: string) => void }) {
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
            my={5}
            placeholder="Search for data type"
        />
    );
}

export default Searchbar;
