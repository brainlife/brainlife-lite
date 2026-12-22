import { Box, Typography } from '@mui/material';
import { Crown, Shield, UserRound, Users } from 'lucide-react';
import { ReactElement, ReactNode } from 'react';
import { ProjectMembershipRole } from '../hooks/useProjectListItem.helpers';

export const appChipSx = {
    height: 20,
    maxWidth: 'min(140px, 100%)',
    minWidth: 0,
    boxSizing: 'border-box',
    overflow: 'hidden',
    borderRadius: '6px',
    typography: 'caption',
    color: 'text.secondary',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    '& .MuiChip-label': {
        display: 'block',
        minWidth: 0,
        px: 0.7,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
    },
} as const;

export const MEMBERSHIP_ROLE_META: Record<ProjectMembershipRole, { label: string; icon: ReactElement }> = {
    owner: { label: 'Owner', icon: <Crown size={12} /> },
    admin: { label: 'Admin', icon: <Shield size={12} /> },
    member: { label: 'Member', icon: <Users size={12} /> },
    guest: { label: 'Guest', icon: <UserRound size={12} /> },
};

export const statusChipSx = {
    borderRadius: '12px',
    height: 20,
    typography: 'caption',
    px: 0.5,
} as const;

export function SideCell({ label, isEmpty, children }: { label: string; isEmpty: boolean; children: ReactNode }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: { xs: 'row', md: 'column' },
                alignItems: { xs: 'center', md: 'stretch' },
                alignSelf: 'stretch',
                gap: 0.4,
                px: { xs: 0, md: 1 },
                pl: { xs: 0, sm: 8, md: 1 },
                width: { xs: '100%', md: 120, lg: 150 },
                height: { xs: 'auto', md: '100%' },
                flexShrink: 0,
                minWidth: 0,
                minHeight: 0,
                overflow: 'hidden',
            }}
        >
            <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                    display: { xs: 'inline', md: 'none' },
                    typography: 'caption',
                    textTransform: 'uppercase',
                    flexShrink: 0,
                    minWidth: 64,
                }}
            >
                {isEmpty ? `No ${label}` : label}
            </Typography>
            <Box sx={{ display: 'flex', flex: 1, minWidth: 0, minHeight: 0, width: '100%', height: '100%' }}>
                {children}
            </Box>
        </Box>
    );
}

export function MetaStat({ icon, label }: { icon: ReactNode; label: string }) {
    return (
        <Box
            sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.4,
                color: 'text.secondary',
                minWidth: 0,
                flex: '0 1 auto',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0, opacity: 0.85 }}>{icon}</Box>
            <Typography variant="data" title={label} sx={{ lineHeight: 1.2, minWidth: 0 }}>
                {label}
            </Typography>
        </Box>
    );
}
