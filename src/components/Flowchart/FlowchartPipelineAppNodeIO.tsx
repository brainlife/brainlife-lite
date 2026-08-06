import DatatypeNext from '@/components/DatatypeNext';
import { IApp, IDataType } from '@/models/App.model';
import { Stack, Tooltip, Typography } from '@mui/material';

const MAX_VISIBLE_IO = 6;

type AppIoItem = IApp['inputs'][number] | IApp['outputs'][number];

function HiddenIoMore({ items }: { items: AppIoItem[] }) {
    if (items.length === 0) return null;

    return (
        <Tooltip
            slotProps={{
                tooltip: {
                    sx: {
                        bgcolor: 'background.paper',
                        color: 'text.primary',
                        border: 1,
                        borderColor: 'divider',
                        boxShadow: 2,
                        maxWidth: 320,
                        p: 1,
                    },
                },
            }}
            title={
                <Stack spacing={0.25}>
                    {items.map((item) => (
                        <DatatypeNext
                            key={item.id || item._id}
                            size="sm"
                            name={(item.datatype as IDataType)?.name || ''}
                            datatypeTags={item.datatype_tags ?? []}
                            annotations={[]}
                            optional={item.optional}
                            useShortName
                        />
                    ))}
                </Stack>
            }
        >
            <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontSize: '0.7rem', pl: 0.25, cursor: 'default' }}
            >
                +{items.length} more
            </Typography>
        </Tooltip>
    );
}

export default function FlowchartPipelineAppNodeIO({
    inputs,
    outputs,
}: {
    inputs: IApp['inputs'];
    outputs: IApp['outputs'];
}) {
    const visibleInputs = inputs.slice(0, MAX_VISIBLE_IO);
    const visibleOutputs = outputs.slice(0, MAX_VISIBLE_IO);
    const hiddenInputs = inputs.slice(MAX_VISIBLE_IO);
    const hiddenOutputs = outputs.slice(MAX_VISIBLE_IO);

    return (
        <Stack
            direction="row"
            alignItems="flex-start"
            spacing={2}
            width={1}
            minHeight={0}
            flex={1}
            sx={{ overflow: 'hidden' }}
        >
            <Stack flex={1} minWidth={0} sx={{ overflow: 'hidden' }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                    Inputs
                </Typography>
                {visibleInputs.map((input) => (
                    <DatatypeNext
                        key={input.id || input._id}
                        size="sm"
                        name={(input.datatype as IDataType)?.name || ''}
                        datatypeTags={input.datatype_tags ?? []}
                        annotations={[]}
                        optional={input.optional}
                        useShortName
                    />
                ))}
                <HiddenIoMore items={hiddenInputs} />
            </Stack>
            <Stack flex={1} minWidth={0} sx={{ overflow: 'hidden' }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                    Outputs
                </Typography>
                {visibleOutputs.map((output) => (
                    <DatatypeNext
                        key={output.id || output._id}
                        size="sm"
                        name={(output.datatype as IDataType)?.name || ''}
                        datatypeTags={output.datatype_tags ?? []}
                        annotations={[]}
                        optional={output.optional}
                        useShortName
                    />
                ))}
                <HiddenIoMore items={hiddenOutputs} />
            </Stack>
        </Stack>
    );
}
