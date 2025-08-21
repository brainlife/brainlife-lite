import { Typography, Avatar, Box, BoxProps } from '@mui/material';
import { School } from 'lucide-react';

function UserProfile({
    bio = '',
    institution = '',
    username = '',
    fullname = '',
    avatar = '',
    containerBoxProps = {},
}: {
    bio: string | undefined;
    institution: string | undefined;
    username: string | undefined;
    fullname: string | undefined;
    avatar: string | undefined;
    containerBoxProps?: BoxProps;
}) {
    return (
        <Box sx={containerBoxProps} p={2}>
            <Box color="primary" display="flex" mb={1}>
                <Avatar src={avatar} sx={{ width: '50px', height: '50px' }} />
                <Box color="primary.main" marginLeft={2} display="flex" flexDirection="column">
                    <Typography lineHeight="normal" variant="caption">
                        {fullname}
                    </Typography>
                    <Typography lineHeight="normal" sx={{ marginTop: '4px', marginBottom: '6px' }} variant="caption">
                        {username}
                    </Typography>
                    <Typography lineHeight="normal" variant="caption" display="flex" alignItems="center">
                        <School size={14} style={{ marginRight: '4px' }} /> {institution}
                    </Typography>
                </Box>
            </Box>
            <Typography variant="caption" lineHeight="normal" color="primary.main">
                {bio}
            </Typography>
        </Box>
    );
}

export default UserProfile;
