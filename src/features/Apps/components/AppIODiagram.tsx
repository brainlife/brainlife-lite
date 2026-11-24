import brainlifeMark from '@/assets/brainlife-mark-blue-teal.svg';
import AvatarBrainlife from '@/components/Avatar/AvatarBrainlife';
import DatatypeNext from '@/components/DatatypeNext';
import ExpandableText from '@/components/ExpandableText';
import { IApp, IDataType } from '@/models/App.model';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { ReactNode } from 'react';

function FlowArrow() {
    return (
        <Box sx={{ flexShrink: 0, alignSelf: 'center', color: 'primary.main', px: { xs: 0, md: 0.25, xl: 1 } }}>
            <Box sx={{ display: { xs: 'none', md: 'block' }, lineHeight: 0 }}>
                <ArrowRight size={18} />
            </Box>
            <Box sx={{ display: { xs: 'block', md: 'none' }, lineHeight: 0 }}>
                <ArrowDown size={14} />
            </Box>
        </Box>
    );
}

function IOColumn({ title, children }: { title: string; children: ReactNode }) {
    return (
        <Box
            sx={{
                flex: '1 1 0',
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Typography variant="body2" color="primary" sx={{ mb: 1 }}>
                {title}
            </Typography>
            {children}
        </Box>
    );
}

function IOItem({ id, description, children }: { id?: string; description?: string; children: ReactNode }) {
    return (
        <Stack
            spacing={0.25}
            sx={{
                bgcolor: 'surfaceMuted',
                borderRadius: 1,
                px: 1,
                py: 0.75,
                minWidth: 0,
            }}
        >
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
                <Box sx={{ minWidth: 0, flex: 1 }}>{children}</Box>
                {id ? (
                    <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
                        {id}
                    </Typography>
                ) : null}
            </Stack>
            {description ? (
                <ExpandableText variant="data" color="text.secondary">
                    {description}
                </ExpandableText>
            ) : null}
        </Stack>
    );
}

function AppNode({ app }: { app: IApp }) {
    return (
        <Paper
            elevation={0}
            sx={{
                p: 1,
                flexShrink: 0,
                alignSelf: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
            }}
        >
            <AvatarBrainlife
                {...app}
                avatar={app.avatar || brainlifeMark}
                avatarProps={{
                    sx: { width: 64, height: 64 },
                    children: (
                        <Box
                            component="img"
                            src={brainlifeMark}
                            alt=""
                            sx={{ width: '100%', height: '100%', objectFit: 'contain', bgcolor: 'background.paper' }}
                        />
                    ),
                }}
            />
        </Paper>
    );
}

function AppIODiagram({ app, annotations = [] }: { app: IApp; annotations?: string[] }) {
    return (
        <Box
            sx={{
                minWidth: 0,
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                alignItems: 'stretch',
                gap: 2,
            }}
        >
            <IOColumn title="Inputs">
                {app.inputs.length === 0 ? (
                    <Typography variant="caption" color="warning.main">
                        No inputs
                    </Typography>
                ) : (
                    <Stack spacing={1} sx={{ minWidth: 0 }}>
                        {app.inputs.map((input) => (
                            <IOItem
                                key={input.id || input._id}
                                id={input.id}
                                description={input.desc || (input.datatype as IDataType)?.desc}
                            >
                                <DatatypeNext
                                    size="md"
                                    optional={input.optional}
                                    name={(input.datatype as IDataType)?.name || ''}
                                    datatypeTags={input.datatype_tags ?? []}
                                    useShortName
                                    annotations={[]}
                                />
                            </IOItem>
                        ))}
                    </Stack>
                )}
            </IOColumn>
            <FlowArrow />
            <AppNode app={app} />
            <FlowArrow />
            <IOColumn title="Outputs">
                {app.outputs.length === 0 ? (
                    <Typography variant="caption" color="warning.main">
                        No outputs
                    </Typography>
                ) : (
                    <Stack spacing={1} sx={{ minWidth: 0 }}>
                        {app.outputs.map((output) => (
                            <IOItem
                                key={output.id || output._id}
                                id={output.id}
                                description={output.desc || (output.datatype as IDataType)?.desc}
                            >
                                <DatatypeNext
                                    size="md"
                                    optional={output.optional}
                                    name={(output.datatype as IDataType)?.name || ''}
                                    datatypeTags={output.datatype_tags ?? []}
                                    datatypeTagsPassInputId={output.datatype_tags_pass ?? undefined}
                                    useShortName
                                    annotations={annotations}
                                />
                            </IOItem>
                        ))}
                    </Stack>
                )}
            </IOColumn>
        </Box>
    );
}

export default AppIODiagram;
