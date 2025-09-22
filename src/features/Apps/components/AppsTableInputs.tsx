import Datatype from '@/components/Datatype';
import { IBrainlifeLiteApp, IDataType } from '@/models/App.model';
import { Box } from '@mui/material';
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
                    <Datatype
                        key={input.id}
                        datatypeTags={input.datatype_tags || []}
                        name={datatype?.name || ''}
                        useShortName
                        supportsGroupAnalysis={datatype?.groupAnalysis || false}
                        supportsValidation={!!datatype.validator}
                        displayMode="single-line-all"
                        annotations={[]}
                    />
                );
            })}
        </Box>
    );
}
