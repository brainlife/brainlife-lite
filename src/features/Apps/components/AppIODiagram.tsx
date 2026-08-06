import AvatarBrainlife from '@/components/AvatarBrainlife';
import Datatype from '@/components/Datatype';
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
                bgcolor: 'grey.50',
                borderRadius: 1,
                p: { xs: 0.5, sm: 0.5, md: 1, lg: 1, xl: 2.5 },
                border: '1px solid',
                borderColor: 'divider',
                flex: '1 1 0',
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Typography variant="body2" color="primary" fontWeight="bold" sx={{ mb: { xs: 1, md: 1.5 } }}>
                {title}
            </Typography>
            {children}
        </Box>
    );
}

function AppNode({ app }: { app: IApp }) {
    return (
        <Paper
            elevation={1}
            sx={{
                p: { xs: 0.5, md: 1.25 },
                my: { xs: 0, md: 0 },
                flexShrink: 0,
                alignSelf: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                width: { xs: 'auto', md: 72 },
                border: '1px solid',
                borderColor: 'primary.main',
            }}
        >
            <AvatarBrainlife
                {...app}
                avatarProps={{
                    sx: { width: 35, height: 35, mb: 0.5 },
                    variant: 'rounded',
                }}
            />
            <Typography
                variant="caption"
                fontWeight="bold"
                color="primary"
                sx={{
                    lineHeight: 1.2,
                    fontSize: '0.65rem',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                }}
            >
                {app.name}
            </Typography>
        </Paper>
    );
}

function AppIODiagram({ app }: { app: IApp }) {
    return (
        <Box
            sx={{
                minWidth: 0,
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                alignItems: 'stretch',
                gap: { xs: 0, sm: 0, md: 0.5, lg: 0.5, xl: 3 },
                p: { xs: 0, sm: 0, md: 0.5, lg: 0.5, xl: 1.5 },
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
                            <Box key={input.id || input._id} sx={{ display: 'flex', flexDirection: 'column' }}>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    style={{ lineHeight: '0.5', paddingLeft: '2px' }}
                                >
                                    <b>{input.id}</b>
                                </Typography>
                                <Datatype
                                    size="md"
                                    optional={input.optional}
                                    name={(input.datatype as IDataType)?.name || ''}
                                    datatypeTags={input.datatype_tags ?? []}
                                    useShortName
                                    displayMode="multi-line"
                                    annotations={[]}
                                />
                            </Box>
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
                    <Stack spacing={0.75} sx={{ minWidth: 0 }}>
                        {app.outputs.map((output) => (
                            <Box key={output.id || output._id} sx={{ display: 'flex', flexDirection: 'column' }}>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    style={{ lineHeight: '0.5', paddingLeft: '2px' }}
                                >
                                    <b>{output.id}</b>
                                </Typography>
                                <Datatype
                                    size="md"
                                    optional={output.optional}
                                    name={(output.datatype as IDataType)?.name || ''}
                                    datatypeTags={output.datatype_tags ?? []}
                                    datatypesPass={output.datatype_tags_pass || undefined}
                                    useShortName
                                    displayMode="multi-line"
                                    annotations={[]}
                                />
                            </Box>
                        ))}
                    </Stack>
                )}
            </IOColumn>
        </Box>
    );
}

export default AppIODiagram;
