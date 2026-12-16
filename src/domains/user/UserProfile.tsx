import { Avatar, Box, Stack, StackProps, Typography } from '@mui/material';
import { Mail } from 'lucide-react';
import CopyButton from '@/ui/CopyButton/CopyButton';
import ExpandableText from '@/ui/ExpandableText';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

interface UserProfileProps {
    bio?: string;
    institution?: string;
    username?: string;
    fullname?: string;
    avatar?: string;
    email?: string;
    containerBoxProps?: StackProps;
}

function UserProfile({ bio, institution, username, fullname, avatar, email, containerBoxProps }: UserProfileProps) {
    const title = fullname || username || '';
    const initials = title
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');

    return (
        <Stack
            spacing={1.25}
            p={1.5}
            {...containerBoxProps}
            sx={[
                sleekScrollbarSx,
                ...(Array.isArray(containerBoxProps?.sx) ? containerBoxProps.sx : [containerBoxProps?.sx]),
            ]}
        >
            <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar
                    src={avatar}
                    alt={title}
                    sx={{
                        width: 44,
                        height: 44,
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        fontSize: '0.95rem',
                        fontWeight: 600,
                    }}
                >
                    {initials}
                </Avatar>
                <Stack spacing={0.25} minWidth={0} flex={1}>
                    {title && (
                        <Typography variant="body1" fontWeight={600} color="text.primary" noWrap lineHeight={1.25}>
                            {title}
                        </Typography>
                    )}
                    {fullname && username && (
                        <Typography variant="caption" color="text.secondary" noWrap lineHeight={1.25}>
                            @{username}
                        </Typography>
                    )}
                    {institution && (
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            noWrap
                            lineHeight={1.3}
                            display="flex"
                            alignItems="center"
                            gap={0.5}
                        >
                            {institution}
                        </Typography>
                    )}
                </Stack>
            </Stack>
            {bio && (
                <Box sx={{ color: 'text.secondary' }}>
                    <ExpandableText noOfLines={3} sx={{ fontSize: '11px' }}>
                        {bio}
                    </ExpandableText>
                </Box>
            )}
            {email && (
                <Stack
                    direction="row"
                    spacing={0.75}
                    alignItems="center"
                    minWidth={0}
                    color="text.secondary"
                    sx={{ bgcolor: 'background.default', borderRadius: 1, px: 1, py: 0.25 }}
                >
                    <Mail size={13} />
                    <Typography variant="caption" color="inherit" noWrap lineHeight={1.2} flex={1} minWidth={0}>
                        {email}
                    </Typography>
                    <CopyButton textToCopy={email} tooltip="Copy email" size="small" sx={{ p: 0.25, flexShrink: 0 }} />
                </Stack>
            )}
        </Stack>
    );
}

export default UserProfile;
