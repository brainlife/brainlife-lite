import brainlifeLogo from '@/assets/logo.svg';
import { Box, SxProps, Theme } from '@mui/material';
import { Cog } from 'lucide-react';
import { useState } from 'react';

/**
 * A resource's own image, or the brainlife.io mark with a gear (compute) when it has none or the image fails to load.
 * Fills its container; size it with `sx`.
 */
function ResourceAvatar({ avatar, alt = '', sx }: { avatar?: string; alt?: string; sx?: SxProps<Theme> }) {
    const [failed, setFailed] = useState(false);
    const showOwn = !!avatar && !failed;

    return (
        <Box
            sx={[
                { position: 'relative', flexShrink: 0, borderRadius: 1, overflow: 'hidden', bgcolor: 'surfaceMuted' },
                ...(Array.isArray(sx) ? sx : [sx]),
            ]}
        >
            <Box
                component="img"
                src={showOwn ? avatar : brainlifeLogo}
                alt={alt}
                onError={() => setFailed(true)}
                sx={{ width: '100%', height: '100%', objectFit: showOwn ? 'cover' : 'contain', p: showOwn ? 0 : '12%' }}
            />
            {!showOwn && (
                <Box
                    sx={{
                        position: 'absolute',
                        right: '4%',
                        bottom: '4%',
                        width: '42%',
                        height: '42%',
                        borderRadius: '50%',
                        bgcolor: 'background.paper',
                        color: 'text.secondary',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Cog width="80%" height="80%" strokeWidth={2} />
                </Box>
            )}
        </Box>
    );
}

export default ResourceAvatar;
