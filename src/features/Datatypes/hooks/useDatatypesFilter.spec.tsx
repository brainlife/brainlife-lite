import { IDataType } from '@/domains/datatype/Datatype.model';
import { act, renderHook } from '@testing-library/react';
import useDatatypesFilter from './useDatatypesFilter';

function buildDatatype(overrides: Partial<IDataType> = {}): IDataType {
    return {
        _id: 'datatype-1',
        name: 'Alpha',
        desc: 'First datatype',
        ...overrides,
    };
}

const sampleDatatypes: IDataType[] = [
    buildDatatype({ _id: '1', name: 'Zeta', desc: 'Structural MRI volume' }),
    buildDatatype({ _id: '2', name: 'Alpha', desc: 'Functional time series', validator: 'validator-repo' }),
    buildDatatype({
        _id: '3',
        name: 'Beta',
        desc: 'Notebook-friendly output',
        groupAnalysis: true,
    }),
    buildDatatype({
        _id: '4',
        name: 'Gamma',
        desc: 'Validated notebook datatype',
        validator: 'validator-repo',
        groupAnalysis: true,
    }),
];

describe('useDatatypesFilter', () => {
    it('returns all datatypes sorted by name when no filters are applied', () => {
        const { result } = renderHook(() => useDatatypesFilter(sampleDatatypes));

        expect(result.current.filteredDatatypes.map((datatype) => datatype._id)).toEqual(['2', '3', '4', '1']);
    });

    it('filters by name search', () => {
        const { result } = renderHook(() => useDatatypesFilter(sampleDatatypes));

        act(() => {
            result.current.setNameSearch('beta');
        });

        expect(result.current.filteredDatatypes.map((datatype) => datatype._id)).toEqual(['3']);
    });

    it('filters by description search', () => {
        const { result } = renderHook(() => useDatatypesFilter(sampleDatatypes));

        act(() => {
            result.current.setNameSearch('structural');
        });

        expect(result.current.filteredDatatypes.map((datatype) => datatype._id)).toEqual(['1']);
    });

    it('normalizes search text with trim and case insensitivity', () => {
        const { result } = renderHook(() => useDatatypesFilter(sampleDatatypes));

        act(() => {
            result.current.setNameSearch('  GAMMA  ');
        });

        expect(result.current.filteredDatatypes.map((datatype) => datatype._id)).toEqual(['4']);
    });

    it('filters to datatypes with a validator when validation filter is enabled', () => {
        const { result } = renderHook(() => useDatatypesFilter(sampleDatatypes));

        act(() => {
            result.current.setFilterByValidation(true);
        });

        expect(result.current.filteredDatatypes.map((datatype) => datatype._id)).toEqual(['2', '4']);
    });

    it('filters to datatypes that support Jupyter notebooks when that filter is enabled', () => {
        const { result } = renderHook(() => useDatatypesFilter(sampleDatatypes));

        act(() => {
            result.current.setFilterByJupyterNotebooks(true);
        });

        expect(result.current.filteredDatatypes.map((datatype) => datatype._id)).toEqual(['3', '4']);
    });

    it('filters to datatypes that include any selected user', () => {
        const datatypes = [
            buildDatatype({ _id: '1', name: 'Alpha', admins: ['10', '20'] }),
            buildDatatype({ _id: '2', name: 'Beta', admins: ['20'] }),
            buildDatatype({ _id: '3', name: 'Gamma', admins: ['30'] }),
            buildDatatype({ _id: '4', name: 'Delta' }),
        ];
        const { result } = renderHook(() => useDatatypesFilter(datatypes));

        expect(result.current.adminIds).toEqual(['10', '20', '30']);

        act(() => {
            result.current.setSelectedUsers([{ sub: 20, fullname: 'Second User' }]);
        });

        expect(result.current.filteredDatatypes.map((datatype) => datatype._id)).toEqual(['1', '2']);
    });

    it('matches a datatype when any of several selected users is an admin', () => {
        const datatypes = [
            buildDatatype({ _id: '1', name: 'Alpha', admins: ['10'] }),
            buildDatatype({ _id: '2', name: 'Beta', admins: ['30'] }),
        ];
        const { result } = renderHook(() => useDatatypesFilter(datatypes));

        act(() => {
            result.current.setSelectedUsers([
                { sub: 10, fullname: 'First User' },
                { sub: 30, fullname: 'Third User' },
            ]);
        });

        expect(result.current.filteredDatatypes.map((datatype) => datatype._id)).toEqual(['1', '2']);
    });

    it('applies search and checkbox filters together', () => {
        const { result } = renderHook(() => useDatatypesFilter(sampleDatatypes));

        act(() => {
            result.current.setNameSearch('notebook');
            result.current.setFilterByValidation(true);
            result.current.setFilterByJupyterNotebooks(true);
        });

        expect(result.current.filteredDatatypes.map((datatype) => datatype._id)).toEqual(['4']);
    });

    it('returns an empty list when nothing matches the active filters', () => {
        const { result } = renderHook(() => useDatatypesFilter(sampleDatatypes));

        act(() => {
            result.current.setNameSearch('nonexistent');
        });

        expect(result.current.filteredDatatypes).toEqual([]);
        expect(result.current.sortedDatatypes).toHaveLength(sampleDatatypes.length);
    });
});
