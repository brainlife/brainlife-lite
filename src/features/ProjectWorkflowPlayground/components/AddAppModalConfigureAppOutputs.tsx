import { IApp, IDataType } from '@/models/App.model';
import { Box } from '@chakra-ui/react';

function AddAppModalConfigureOutputs({ outputs }: { outputs: IApp['outputs'] }) {
    return (
        <Box>
            {outputs.map((output) => {
                const datatype = output.datatype as IDataType;
                return <Box key={output._id}></Box>;
            })}
        </Box>
    );
}

export default AddAppModalConfigureOutputs;
