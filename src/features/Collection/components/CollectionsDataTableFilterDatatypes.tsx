import { IAutocompleteBaseOption } from '@/components/AutocompleteChakra/AutocompleteChakra.types';
import AutocompleteMulti from '@/components/AutocompleteChakra/AutocompleteMultiChakra';
import { IDatatypeDisplayWithId } from '@/features/Apps/components/AppsTableHeaderFilterDatatypes';
import useGetDatasetsForCollection from '@/hooks/useGetDatasetsForCollection';
import useGetDatatypesMap from '@/hooks/useGetDatatypesMap';
import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { Box } from '@chakra-ui/react';
import { MultiValue } from 'chakra-react-select';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

function CollectionsDataTableFilterDatatypes({
    value,
    onChange,
}: {
    value: IDatatypeDisplayWithId[];
    onChange: (datatypes: IDatatypeDisplayWithId[]) => void;
}) {
    const { collectionId } = useParams<{ collectionId: string }>();
    const { data, isLoading: getDatasetIsLoading } = useGetDatasetsForCollection(collectionId);
    const { datatypesMap, isLoading } = useGetDatatypesMap();

    const allDatatypes = useMemo(() => {
        if (getDatasetIsLoading || !data || isLoading) return [];

        const distinctDatatypes = new Map<string, IDatatypeDisplayWithId>();

        for (const dataset of data) {
            const datatypeId = dataset.dataset?.datatype as string;
            if (!datatypeId) continue;
            const datatype = datatypesMap.get(datatypeId);
            if (!datatype) return [];
            distinctDatatypes.set(datatypeId, {
                _id: datatypeId,
                supportsJupyterNotebook: datatype.groupAnalysis || false,
                name: formatDatatypeToShortName(datatype.name || ''),
                datatypeTags: datatype.datatype_tags || [],
                validator: !!datatype.validator,
            });
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        return Array.from(distinctDatatypes).map(([_, dataset]) => {
            return {
                value: dataset,
                label: dataset.name,
            };
        });
    }, [data, datatypesMap, getDatasetIsLoading, isLoading]);

    const selectedOptions = useMemo(() => {
        if (!value) return [];
        return value.map((x) => ({
            value: x,
            label: x.name,
        }));
    }, [value]);

    const handleChange = (newValue: MultiValue<IAutocompleteBaseOption<IDatatypeDisplayWithId>>) => {
        onChange(newValue.map((x) => x.value));
    };

    return (
        <Box bgColor="currBgColor">
            <AutocompleteMulti
                size="sm"
                placeholder="select tags..."
                chakraStyles={{
                    placeholder: (provided) => ({
                        ...provided,
                        fontSize: 'xs',
                        fontWeight: 'normal',
                        textTransform: 'none',
                    }),
                    control: (provided, state) => ({
                        ...provided,
                        h: state.isFocused ? '100%' : '32px',
                    }),
                    valueContainer: (provided) => ({
                        ...provided,
                        height: '100%',
                        overflowY: 'auto',
                        bgColor: 'currBgColor',
                    }),
                    option: (provided) => ({
                        ...provided,
                        fontSize: 'xs',
                        wordBreak: 'break-all',
                        textOverflow: 'wrap',
                    }),
                    multiValue: (provided) => ({
                        ...provided,
                        fontSize: '10px',
                        textTransform: 'lowercase',
                        padding: '0px 2px',
                    }),
                    multiValueRemove: (provided) => ({
                        ...provided,
                        marginLeft: '0px',
                    }),
                    dropdownIndicator: (provided) => ({
                        ...provided,
                        padding: '0 4px',
                    }),
                }}
                onChange={handleChange}
                selectedOptions={selectedOptions}
                options={allDatatypes}
            />
        </Box>
    );
}

export default CollectionsDataTableFilterDatatypes;
