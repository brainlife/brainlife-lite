import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import Datatype from '@/components/Datatype';
import { IDataType } from '@/models/App.model';
import { Box, Paper, Stack, Typography } from '@mui/material';

function DatatypeListItem({ datatype }: { datatype: IDataType }) {
    const maintainerIds = [...new Set(datatype.admins ?? [])].filter(Boolean);

    return (
        <Paper
            elevation={0}
            sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'hidden',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                '&:hover': {
                    borderColor: 'primary.light',
                    boxShadow: 1,
                },
            }}
        >
            <Box sx={{ p: { xs: 2, md: 3 } }}>
                <Stack spacing={1.25}>
                    <Datatype
                        name={datatype.name || ''}
                        useShortName
                        displayMode="single-line-all"
                        datatypeTags={[]}
                        annotations={[]}
                        size="lg"
                        supportsGroupAnalysis={datatype.groupAnalysis ?? false}
                        supportsValidation={!!datatype.validator}
                    />

                    {datatype.desc && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                lineHeight: 1.7,
                                display: '-webkit-box',
                                WebkitLineClamp: { xs: 2, sm: 3 },
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                            }}
                        >
                            {datatype.desc}
                        </Typography>
                    )}

                    {maintainerIds.length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75 }}>
                            {maintainerIds.map((userId) => (
                                <AvatarProfileProjectUser
                                    key={userId}
                                    userId={userId}
                                    variant="dense"
                                    displayName="fullname"
                                />
                            ))}
                        </Box>
                    )}
                </Stack>
            </Box>
        </Paper>
    );
}

export default DatatypeListItem;
