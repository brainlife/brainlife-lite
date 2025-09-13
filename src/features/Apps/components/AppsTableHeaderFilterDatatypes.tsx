import { IAutocompleteBaseOption } from '@/components/AutocompleteChakra/AutocompleteChakra.types';
import AutocompleteMulti from '@/components/AutocompleteChakra/AutocompleteMultiChakra';
import { IDatatypeDisplay } from '@/components/DatatypeChakra';
import { appQueries } from '@/hooks/appQueries';
import { IDataType } from '@/models/App.model';
import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { Box } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { MultiValue } from 'chakra-react-select';
import { useMemo } from 'react';

export type IDatatypeDisplayWithId = IDatatypeDisplay & { _id: string };

function AppsTableHeaderFilterDatatypes({
    value,
    onChange,
}: {
    value: IDatatypeDisplayWithId[];
    onChange: (datatypes: IDatatypeDisplayWithId[]) => void;
}) {
    const { data } = useQuery(appQueries.list());

    const allDatatypes = useMemo(() => {
        if (!data) return [];

        const distinctDatatypes = new Map<string, IDatatypeDisplayWithId>();

        for (const app of data) {
            for (const input of app.inputs) {
                const inputDatatype = input.datatype as IDataType;
                if (inputDatatype._id && !distinctDatatypes.has(inputDatatype._id)) {
                    distinctDatatypes.set(inputDatatype._id, {
                        _id: inputDatatype._id,
                        supportsJupyterNotebook: inputDatatype?.groupAnalysis || false,
                        name: formatDatatypeToShortName(inputDatatype?.name || ''),
                        datatypeTags: inputDatatype.datatype_tags || [],
                        validator: !!inputDatatype.validator,
                    });
                }
            }

            for (const output of app.outputs) {
                const outputDatatype = output.datatype as IDataType;
                if (outputDatatype._id && !distinctDatatypes.has(outputDatatype._id)) {
                    distinctDatatypes.set(outputDatatype._id, {
                        _id: outputDatatype._id,
                        supportsJupyterNotebook: outputDatatype?.groupAnalysis || false,
                        name: formatDatatypeToShortName(outputDatatype?.name || ''),
                        datatypeTags: outputDatatype.datatype_tags || [],
                    });
                }
            }
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        return Array.from(distinctDatatypes).map(([_, dataset]) => {
            return {
                value: dataset,
                label: dataset.name,
            };
        });
    }, [data]);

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
                placeholder="datatype..."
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

export default AppsTableHeaderFilterDatatypes;
