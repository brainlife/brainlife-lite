import brainlifeLogo from '@/assets/logo.svg';
import { Box, SxProps, Theme } from '@mui/material';
import { LucideIcon } from 'lucide-react';
import { useState } from 'react';

/**
 * An avatar image, or the brainlife.io logo with a small badge saying what the thing is (a gear for Apps, a
 * processor chip for computing resources) when there is no image or it fails to load.
 */
function BrandAvatar({
    avatar,
    alt,
    badge: Badge,
    iconSize,
    sx,
}: {
    avatar?: string;
    alt: string;
    badge: LucideIcon;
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

    // No image (or it failed): the brainlife.io logo with the badge.
    return (
        <Box
            data-testid="brand-avatar-fallback"
            sx={[
                { position: 'relative', bgcolor: 'surfaceMuted', overflow: 'hidden' },
                ...(Array.isArray(sx) ? sx : [sx]),
            ]}
        >
            <Box
                component="img"
                src={brainlifeLogo}
                alt=""
                sx={{ width: '100%', height: '100%', objectFit: 'contain', p: '12%', boxSizing: 'border-box' }}
            />
            <Box
                sx={{
                    position: 'absolute',
                    right: '4%',
                    bottom: '4%',
                    width: iconSize * 0.85,
                    height: iconSize * 0.85,
                    borderRadius: '50%',
                    bgcolor: 'background.paper',
                    color: 'text.secondary',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Badge size={iconSize * 0.6} strokeWidth={2} />
            </Box>
        </Box>
    );
}

export default BrandAvatar;
