import { useMemo, useState } from 'react';
import { filterAndSortS3Items, getNextSortDirection, type SortDirection } from '../ProjectDataS3.helpers';
import type { S3Item } from '../s3.helpers';

function useS3ItemFilters(s3Items: S3Item[]) {
    const [nameFilter, setNameFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [sortByModified, setSortByModified] = useState<SortDirection>(undefined);
    const [sortBySize, setSortBySize] = useState<SortDirection>(undefined);
    const [sortByName, setSortByName] = useState<SortDirection>(undefined);

    const filteredS3Items = useMemo(
        () => filterAndSortS3Items(s3Items, { nameFilter, typeFilter, sortByModified, sortBySize, sortByName }),
        [nameFilter, s3Items, sortByModified, sortByName, sortBySize, typeFilter]
    );

    const handleSizeSortToggle = () => {
        setSortByModified(undefined);
        setSortByName(undefined);
        setSortBySize(getNextSortDirection);
    };

    const handleModifiedSortToggle = () => {
        setSortBySize(undefined);
        setSortByName(undefined);
        setSortByModified(getNextSortDirection);
    };

    const handleNameSortToggle = () => {
        setSortByModified(undefined);
        setSortBySize(undefined);
        setSortByName(getNextSortDirection);
    };

    return {
        nameFilter,
        setNameFilter,
        typeFilter,
        setTypeFilter,
        sortByModified,
        sortBySize,
        sortByName,
        filteredS3Items,
        handleSizeSortToggle,
        handleModifiedSortToggle,
        handleNameSortToggle,
    };
}

export default useS3ItemFilters;
