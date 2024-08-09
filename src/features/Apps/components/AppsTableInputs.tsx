import Datatype from '@/components/Datatype';
import { IApp, IDataType } from '@/models/App.model';
import { Box, Heading, Text } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';

export function AppsTableInputsCell({ getValue }: CellContext<IApp, IApp['inputs']>) {
    // we expect input/outputs to be hydrated with the datatype object
    const sortedInputs = getValue().sort((a, b) => {
        const propA = typeof a.datatype === 'string' ? a.datatype : a.datatype?.name || '';
        const propB = typeof b.datatype === 'string' ? b.datatype : b.datatype?.name || '';
        return propA.localeCompare(propB);
    });

    return (
        <Box>
            {(sortedInputs || []).map((input) => {
                const datatype = input.datatype as IDataType;

                return (
                    <Datatype
                        key={input._id}
                        datatypeTags={input.datatype_tags || []}
                        name={datatype?.name || ''}
                        supportsJupyterNotebook={datatype?.groupAnalysis || false}
                        noOfLines={2}
                    />
                );
            })}
        </Box>
    );
}

export function AppsTableInputsHeader({ table, column }: HeaderContext<IApp, unknown>) {
    return (
        <Box>
            <Heading size="sm">Inputs</Heading>
        </Box>
    );
}
