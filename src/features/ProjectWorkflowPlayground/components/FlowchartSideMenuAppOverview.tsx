import Datatype from '@/components/Datatype';
import { IApp, IDataType } from '@/models/App.model';
import { ITask } from '@/models/Instance.model';
import { Box, Card, CardBody } from '@chakra-ui/react';
import { getCompatibleTaskDataForInput } from '../store/Playground.store.helpers';
import { useGetCompatibleTaskDataForInput } from '../store/Playground.store';
import AutocompleteSelectPlaygroundDatasetDisplay from './AutocompleteSelectPlaygroundDatasetDisplay';

function FlowchartSideMenuAppInputs({ task, app }: { task: ITask; app: IApp }) {
    const compatibleTaskData = useGetCompatibleTaskDataForInput(app.inputs[0]);
    console.log({ compatibleTaskData });

    return (
        <Box>
            {app.inputs.map((input) => {
                const datatype = input.datatype as IDataType;
                return (
                    <Card key={input._id} p="3" h="80px" m="1px" mb="2">
                        <CardBody py="1" px="4">
                            {/* TODO: add more details to this data type */}
                            <AutocompleteSelectPlaygroundDatasetDisplay taskData={compatibleTaskData[0]} />
                        </CardBody>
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
