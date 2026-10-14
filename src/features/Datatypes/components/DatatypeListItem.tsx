import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import DatatypeNext from '@/components/DatatypeNext';
import { IDataType } from '@/models/App.model';
import { Box, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

function DatatypeListItem({ datatype }: { datatype: IDataType }) {
    const maintainerIds = [...new Set(datatype.admins ?? [])].filter(Boolean);

    return (
        <Box
            {...(datatype._id ? { component: RouterLink, to: `/datatypes/${datatype._id}` } : {})}
            sx={{
                display: 'block',
                minWidth: 0,
                px: 1.5,
                py: 1.25,
                textDecoration: 'none',
                color: 'inherit',
                '&:hover': {
                    bgcolor: 'surfaceMuted',
                },
            }}
        >
            <Stack sx={{ minWidth: 0 }}>
                <DatatypeNext
                    name={datatype.name || ''}
                    useShortName
                    datatypeTags={[]}
                    annotations={[]}
                    size="md"
                    supportsGroupAnalysis={datatype.groupAnalysis ?? false}
                    supportsValidation={!!datatype.validator}
                />

                {datatype.desc && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
                        {datatype.desc}
                    </Typography>
                )}

                {maintainerIds.length > 0 && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.5 }}>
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
    );
}

export default DatatypeListItem;
