import DatatypeChakra from '@/components/DatatypeChakra';
import { IBrainlifeLiteApp, IDataType } from '@/models/App.model';
import { Box, Heading } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function AppsTableOutputsCell({ getValue }: CellContext<IBrainlifeLiteApp, IBrainlifeLiteApp['outputs']>) {
    // we expect input/outputs to be hydrated with the datatype object
    const outputs = (getValue() ?? []).sort((a, b) => {
        const propA = typeof a.datatype === 'string' ? a.datatype : a.datatype?.name || '';
        const propB = typeof b.datatype === 'string' ? b.datatype : b.datatype?.name || '';
        return propA.localeCompare(propB);
    });

    return (
        <Box>
            {(outputs || []).map((output) => {
                const datatype = output.datatype as IDataType;

                return (
                    <DatatypeChakra
                        key={output._id}
                        datatypeTags={output.datatype_tags || []}
                        name={datatype?.name || ''}
                        supportsJupyterNotebook={datatype?.groupAnalysis || false}
                        noOfLines={3}
                        datatypesPass={output.datatype_tags_pass || ''}
                        validator={!!datatype.validator}
                    />
                );
            })}
        </Box>
    );
}

export function AppsTableOutputsHeader() {
    return (
        <Box>
            <Heading size="sm">Outputs</Heading>
        </Box>
    );
}
