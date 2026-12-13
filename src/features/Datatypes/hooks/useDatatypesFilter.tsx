import { IBrainlifeLiteProfile } from '@/domains/user/userQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { useMemo, useState } from 'react';

function useDatatypesFilter(datatypes: IDataType[]) {
    const [nameSearch, setNameSearch] = useState('');
    const [filterByValidation, setFilterByValidation] = useState(false);
    const [filterByJupyterNotebooks, setFilterByJupyterNotebooks] = useState(false);
    const [selectedUsers, setSelectedUsers] = useState<IBrainlifeLiteProfile[]>([]);

    const sortedDatatypes = useMemo(
        () => [...datatypes].sort((a, b) => (a.name || '').localeCompare(b.name || '')),
        [datatypes]
    );

    const adminIds = useMemo(() => {
        const ids = new Set<string>();
        datatypes.forEach((datatype) => {
            datatype.admins?.forEach((adminId) => {
                if (adminId) ids.add(adminId);
            });
        });
        return Array.from(ids).sort((a, b) => a.localeCompare(b));
    }, [datatypes]);

    const filteredDatatypes = useMemo(() => {
        const normalizedSearch = nameSearch.trim().toLowerCase();
        const selectedUserIds = new Set(
            selectedUsers.map((user) => user.sub?.toString()).filter((userId): userId is string => Boolean(userId))
        );

        return sortedDatatypes.filter((datatype) => {
            if (filterByValidation && !datatype.validator) return false;
            if (filterByJupyterNotebooks && !datatype.groupAnalysis) return false;

            if (selectedUserIds.size > 0) {
                const datatypeAdmins = datatype.admins ?? [];
                if (!datatypeAdmins.some((adminId) => selectedUserIds.has(adminId))) return false;
            }

            if (!normalizedSearch) return true;

            const name = datatype.name?.toLowerCase() ?? '';
            const description = datatype.desc?.toLowerCase() ?? '';
            return name.includes(normalizedSearch) || description.includes(normalizedSearch);
        });
    }, [filterByJupyterNotebooks, filterByValidation, nameSearch, selectedUsers, sortedDatatypes]);

    return {
        setNameSearch,
        setFilterByValidation,
        setFilterByJupyterNotebooks,
        setSelectedUsers,
        nameSearch,
        filterByValidation,
        filterByJupyterNotebooks,
        selectedUsers,
        adminIds,
        sortedDatatypes,
        filteredDatatypes,
    };
}

export default useDatatypesFilter;
