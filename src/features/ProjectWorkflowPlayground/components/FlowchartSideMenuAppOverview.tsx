import Datatype from '@/components/Datatype';
import { IApp, IDataType } from '@/models/App.model';
import { ITask } from '@/models/Instance.model';
import { Box, Card } from '@chakra-ui/react';

function FlowchartSideMenuAppInputs({ task, app }: { task: ITask; app: IApp }) {
    console.log({ task });

    return (
        <Box>
            {app.inputs.map((input) => {
                const datatype = input.datatype as IDataType;
                return (
                    <Card key={input._id} p="3" h="80px" m="1px" mb="2">
                        <Datatype
                            descNoOfLines={2}
                            noOfLines={2}
                            size="xs"
                            description={datatype.desc || ''}
                            name={datatype.name || ''}
                            datatypeTags={input.datatype_tags || []}
                            supportsJupyterNotebook={datatype.groupAnalysis || false}
                        />
                    </Card>
                );
            })}
        </Box>
    );
}

export default FlowchartSideMenuAppInputs;
