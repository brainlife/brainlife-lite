import { useMemo } from 'react';
import useGetAllDatatypes from './useGetAllDatatypes';
import { IDataType } from '@/models/App.model';

function useGetDatatypesMap() {
    const { data: datatypes, isLoading } = useGetAllDatatypes();

    const datatypesMap = useMemo(() => {
        const datatypesMap = new Map<string, IDataType>();
        if (!datatypes) return datatypesMap;
        datatypes.forEach((datatype) => {
            if (!datatype._id) return;
            datatypesMap.set(datatype._id, datatype);
        });
        return datatypesMap;
    }, [datatypes]);

    return {
        datatypesMap,
        isLoading,
    };
}

export default useGetDatatypesMap;
