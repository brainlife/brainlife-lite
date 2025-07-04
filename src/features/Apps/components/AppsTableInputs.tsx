import DatatypeChakra from '@/components/DatatypeChakra';
import { IBrainlifeLiteApp, IDataType } from '@/models/App.model';
import { Box, Heading } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function AppsTableInputsCell({ getValue }: CellContext<IBrainlifeLiteApp, IBrainlifeLiteApp['inputs']>) {
    // we expect input/outputs to be hydrated with the datatype object
    const inputs = (getValue() ?? []).sort((a, b) => {
        const propA = typeof a.datatype === 'string' ? a.datatype : a.datatype?.name || '';
        const propB = typeof b.datatype === 'string' ? b.datatype : b.datatype?.name || '';
        return propA.localeCompare(propB);
    });

    return (
        <Box>
            {(inputs || []).map((input) => {
                const datatype = input.datatype as IDataType;
                return (
                    <DatatypeChakra
                        key={input.id}
                        datatypeTags={input.datatype_tags || []}
                        optional={input.optional}
                        name={datatype?.name || ''}
                        supportsJupyterNotebook={datatype?.groupAnalysis || false}
                        noOfLines={2}
                        multi={input.multi}
                        validator={!!datatype.validator}
                    />
                );
            })}
        </Box>
    );
}

export function AppsTableInputsHeader() {
    return (
        <Box>
            <Heading size="sm">Inputs</Heading>
        </Box>
    );
}
