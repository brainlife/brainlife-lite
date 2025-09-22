import Datatype from '@/components/Datatype';
import { IBrainlifeLiteApp, IDataType } from '@/models/App.model';
import { Box } from '@mui/material';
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
                    <Datatype
                        key={output._id}
                        useShortName
                        datatypeTags={output.datatype_tags || []}
                        name={datatype?.name || ''}
                        supportsGroupAnalysis={datatype?.groupAnalysis || false}
                        supportsValidation={!!datatype.validator}
                        displayMode="single-line-ellipses"
                        annotations={[]}
                    />
                );
            })}
        </Box>
    );
}
