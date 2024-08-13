import Datatype from '@/components/Datatype';
import { IBrainlifeLiteApp, IDataType } from '@/models/App.model';
import { Box, Heading } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function AppsTableOutputsCell({ getValue, row }: CellContext<IBrainlifeLiteApp, IBrainlifeLiteApp['outputs']>) {
    if (row.getIsExpanded()) {
        return '';
    }

    // we expect input/outputs to be hydrated with the datatype object
    const sortedOutputs = getValue().sort((a, b) => {
        const propA = typeof a.datatype === 'string' ? a.datatype : a.datatype?.name || '';
        const propB = typeof b.datatype === 'string' ? b.datatype : b.datatype?.name || '';
        return propA.localeCompare(propB);
    });

    return (
        <Box>
            {(sortedOutputs || []).map((output) => {
                const datatype = output.datatype as IDataType;

                return (
                    <Datatype
                        key={output._id}
                        datatypeTags={output.datatype_tags || []}
                        name={datatype?.name || ''}
                        supportsJupyterNotebook={datatype?.groupAnalysis || false}
                        noOfLines={2}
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
