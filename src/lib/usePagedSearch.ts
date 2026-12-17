import { useState } from 'react';

// Text search plus fixed-size paging over a list. A new search returns to the first page.
export function usePagedSearch<T>(items: T[], getText: (item: T) => string, pageSize: number) {
    const [search, setSearchText] = useState('');
    const [page, setPage] = useState(0);
    const query = search.toLowerCase().trim();
    const matches = items.filter((item) => getText(item).toLowerCase().includes(query));
    const lastPage = Math.max(0, Math.ceil(matches.length / pageSize) - 1);
    const currentPage = Math.min(page, lastPage);
    const shown = matches.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
    const setSearch = (value: string) => {
        setSearchText(value);
        setPage(0);
    };
    return { search, setSearch, setPage, matches, shown, currentPage, lastPage };
}
