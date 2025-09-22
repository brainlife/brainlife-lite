import Datatype from '@/components/Datatype';
import { IApp, IDataType } from '@/models/App.model';
import { Typography, Chip, Box, Avatar } from '@mui/material';

function AppSummary({ app }: { app: IApp | undefined }) {
    return (
        <Box sx={{ bgcolor: 'grey.100', borderRadius: 1, mt: 1, p: 1 }}>
            <Box sx={{ width: '100%', display: 'flex', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <Avatar sx={{ mr: 2, width: '40px', height: '40px' }} src={app?.avatar} />
                <Box>
                    <Typography variant="h6" sx={{ whiteSpace: 'break-spaces' }}>
                        {app?.name || ''}
                        {app?.github && (
                            <Chip
                                label={app?.github}
                                size="small"
                                sx={{ borderRadius: '4px', ml: 1, fontSize: '0.875rem' }}
                            />
                        )}
                        {app?.github_branch && (
                            <Chip
                                label={app?.github_branch}
                                size="small"
                                sx={{ borderRadius: '4px', ml: 1, fontSize: '0.875rem' }}
                            />
                        )}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {app?.desc_override || app?.desc || 'No description'}
                    </Typography>
                </Box>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: 4 }}>
                <Box>
                    <Typography variant="body2">Inputs</Typography>
                    <Box>
                        {(app?.inputs ?? []).length === 0 && (
                            <Typography variant="body2" color="warning">
                                No inputs
                            </Typography>
                        )}
                        {app?.inputs.map((input) => (
                            <Datatype
                                key={input.id}
                                size="md"
                                datatypeTags={input.datatype_tags || []}
                                name={(input.datatype as IDataType)?.name || ''}
                                useShortName
                                displayMode="single-line-all"
                                annotations={[]}
                            />
                        ))}
                    </Box>
                </Box>
                <Box>
                    <Typography variant="body2">Outputs</Typography>
                    <Box>
                        {(app?.outputs ?? []).length === 0 && (
                            <Typography variant="body2" color="warning">
                                No outputs
                            </Typography>
                        )}
                    </Box>
                    {app?.outputs.map((output) => (
                        <Datatype
                            key={output.id}
                            size="md"
                            datatypeTags={output.datatype_tags || []}
                            datatypesPass={output.datatype_tags_pass || undefined}
                            name={(output.datatype as IDataType)?.name || ''}
                            useShortName
                            displayMode="single-line-all"
                            annotations={[]}
                        />
                    ))}
                </Box>
            </Box>
        </Box>
    );
}

export default AppSummary;
