import Datatype from '@/components/Datatype';
import { IBrainlifeLiteApp, IDataType } from '@/models/App.model';
import { Box, Heading } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function AppsTableInputsCell({ getValue, row }: CellContext<IBrainlifeLiteApp, IBrainlifeLiteApp['inputs']>) {
    if (row.getIsExpanded()) {
        return '';
    }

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

export function AppsTableInputsHeader() {
    return (
        <Box>
            <Heading size="sm">Inputs</Heading>
        </Box>
    );
}
