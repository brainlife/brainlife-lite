import { Box } from '@chakra-ui/react';
import useGetPipelines, { IPipeline } from '../../hooks/useGetPipelines';
import SelectableAction from './SelectableAction';

function SelectableActionsList({
    onSelectAction,
    selectedAction,
}: {
    selectedAction: IPipeline | undefined;
    onSelectAction: (action: IPipeline) => void;
}) {
    const { pipelines } = useGetPipelines();

    return (
        <Box>
            {pipelines.map((pipeline) => (
                <SelectableAction
                    action={pipeline}
                    isSelected={selectedAction?._id === pipeline._id}
                    onSelected={onSelectAction}
                />
            ))}
        </Box>
    );
}

export default SelectableActionsList;
