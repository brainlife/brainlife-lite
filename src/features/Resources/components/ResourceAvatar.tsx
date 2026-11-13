import { Box, SxProps, Theme } from '@mui/material';
import { CloudIcon } from 'lucide-react';
import { useState } from 'react';

function ResourceAvatar({
    avatar,
    alt,
    iconSize,
    sx,
}: {
    avatar?: string;
    alt: string;
    iconSize: number;
    sx?: SxProps<Theme>;
}) {
    // Remember which url failed so a new url gets a fresh attempt without an effect.
    const [failedAvatar, setFailedAvatar] = useState<string>();

    if (avatar && avatar !== failedAvatar) {
        return (
            <Box
                component="img"
                src={avatar}
                alt={alt}
                onError={() => setFailedAvatar(avatar)}
                sx={[{ objectFit: 'cover' }, ...(Array.isArray(sx) ? sx : [sx])]}
            />
        );
    }

    return (
        <Box
            data-testid="resource-avatar-fallback"
            bgcolor="secondary.main"
            sx={[
                { display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'secondary.contrastText' },
                ...(Array.isArray(sx) ? sx : [sx]),
            ]}
        >
            <CloudIcon size={iconSize} strokeWidth={1.75} />
        </Box>
    );
}

export default ResourceAvatar;
