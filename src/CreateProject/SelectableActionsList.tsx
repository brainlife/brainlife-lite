import { Box } from '@chakra-ui/react';
import SelectableAction from './SelectableAction';
import { useParams } from 'react-router-dom';

function SelectableActionsList({
    onSelectAction,
    selectedAction,
}: {
    selectedAction: IPipeline | undefined;
    onSelectAction: (action: IPipeline) => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();

    return (
        <Box>
            {/* {(data?.projects || []).map((pipeline) => (
                <></>
                // <SelectableAction
                //     action={pipeline}
                //     isSelected={selectedAction?._id === pipeline._id}
                //     onSelected={onSelectAction}
                // />
            ))} */}
        </Box>
    );
}

export default SelectableActionsList;
