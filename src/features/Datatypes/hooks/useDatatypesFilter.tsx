import { IDataType } from '@/models/App.model';
import { useMemo, useState } from 'react';

function useDatatypesFilter(datatypes: IDataType[]) {
    const [nameSearch, setNameSearch] = useState('');
    const [filterByValidation, setFilterByValidation] = useState(false);
    const [filterByJupyterNotebooks, setFilterByJupyterNotebooks] = useState(false);

    const sortedDatatypes = useMemo(
        () => [...datatypes].sort((a, b) => (a.name || '').localeCompare(b.name || '')),
        [datatypes]
    );

    const filteredDatatypes = useMemo(() => {
        const normalizedSearch = nameSearch.trim().toLowerCase();

        return sortedDatatypes.filter((datatype) => {
            if (filterByValidation && !datatype.validator) return false;
            if (filterByJupyterNotebooks && !datatype.groupAnalysis) return false;

            if (!normalizedSearch) return true;

            const name = datatype.name?.toLowerCase() ?? '';
            const description = datatype.desc?.toLowerCase() ?? '';
            return name.includes(normalizedSearch) || description.includes(normalizedSearch);
        });
    }, [filterByJupyterNotebooks, filterByValidation, nameSearch, sortedDatatypes]);

    return {
        setNameSearch,
        setFilterByValidation,
        setFilterByJupyterNotebooks,
        nameSearch,
        filterByValidation,
        filterByJupyterNotebooks,
        sortedDatatypes,
        filteredDatatypes,
    };
}

export default useDatatypesFilter;
