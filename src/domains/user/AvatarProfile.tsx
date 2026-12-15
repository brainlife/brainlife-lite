import CancelIcon from '@mui/icons-material/Cancel';
import { Avatar, Box, Chip, IconButton, Skeleton, Tooltip, Typography } from '@mui/material';
import { LucideAlertCircle, X } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { MouseEvent, useState } from 'react';
import UserProfile from './UserProfile';

const profileContainerSx = { width: '72px', height: '66px', display: 'inline-block', position: 'relative' };
const innerProfileContainerSx = {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
};

export interface IAvatarProfileUser {
    fullname?: string;
    username?: string;
    email?: string;
    avatar?: string;
    bio?: string;
    institution?: string;
}

export type AvatarProfileDisplayName = 'default' | 'username' | 'fullname';

function resolveAvatarProfileDisplayName(
    user: IAvatarProfileUser,
    displayName: AvatarProfileDisplayName | undefined
): string | undefined {
    if (displayName === undefined) return undefined;
    if (displayName === 'fullname') return user.fullname || user.username;
    return user.username || user.fullname;
}

function ProfileCornerDeleteButton({
    onDelete,
    label,
    onMouseOver,
}: {
    onDelete: (event: MouseEvent<HTMLButtonElement>) => void;
    label: string;
    onMouseOver: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
    return (
        <IconButton
            size="small"
            aria-label={label}
            onMouseOver={onMouseOver}
            onMouseDown={(event) => {
                event.preventDefault();
                event.stopPropagation();
            }}
            onClick={onDelete}
            sx={{
                position: 'absolute',
                top: 0,
                right: 0,
                p: 0,
                width: 16,
                height: 16,
                minWidth: 0,
                color: 'text.secondary',
            }}
        >
            <X size={12} />
        </IconButton>
    );
}

const tooltipSlotProps = {
    arrow: {
        sx: {
            color: 'background.paper',
        },
    },
    tooltip: {
        sx: {
            backgroundColor: 'background.paper',
            border: '1px solid #e0e0e0',
        },
    },
};

function AvatarProfile({
    user,
    displayName,
    variant = 'default',
    isLoading = false,
    isError = false,
    onDelete,
}: {
    user?: IAvatarProfileUser;
    displayName?: AvatarProfileDisplayName;
    variant?: 'default' | 'dense';
    isLoading?: boolean;
    isError?: boolean;
    onDelete?: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
    const { enqueueSnackbar } = useSnackbar();
    const showName = displayName !== undefined;
    const [isTooltipOpen, setIsTooltipOpen] = useState(false);

    const hideTooltip = (event: MouseEvent<Element>) => {
        event.stopPropagation();
        setIsTooltipOpen(false);
    };

    if (isLoading) {
        if (variant === 'dense') {
            return <Skeleton variant="rounded" width={showName ? 88 : 28} height={24} sx={{ borderRadius: '16px' }} />;
        }

        return (
            <Box sx={profileContainerSx}>
                <Box sx={innerProfileContainerSx}>
                    <Skeleton variant="circular" width={30} height={30} />
                    <Skeleton variant="text" width={40} />
                </Box>
                {onDelete && (
                    <ProfileCornerDeleteButton onDelete={onDelete} label="remove user" onMouseOver={hideTooltip} />
                )}
            </Box>
        );
    }

    if (isError || !user) {
        if (variant === 'dense') {
            return (
                <Chip
                    size="small"
                    color="error"
                    variant="outlined"
                    label="No user"
                    onDelete={onDelete}
                    sx={{ height: 24 }}
                />
            );
        }

        return (
            <Box sx={profileContainerSx}>
                <Box sx={innerProfileContainerSx}>
                    <LucideAlertCircle size={30} color="salmon" />
                    <Typography
                        color="error"
                        sx={{
                            maxWidth: '100%',
                            textOverflow: 'ellipsis',
                            fontSize: '12px',
                            overflow: 'hidden',
                            whiteSpace: 'nowrap',
                            textAlign: 'center',
                            px: '4px',
                        }}
                    >
                        No user
                    </Typography>
                </Box>
                {onDelete && (
                    <ProfileCornerDeleteButton onDelete={onDelete} label="remove user" onMouseOver={hideTooltip} />
                )}
            </Box>
        );
    }

    const handleClick = () => {
        if (!user.email) return;
        const contact = user.fullname ? `${user.fullname} <${user.email}>` : user.email;
        if (!navigator.clipboard) {
            enqueueSnackbar({
                variant: 'error',
                message: 'Unable to copy e-mail to clipboard',
            });
            return;
        }
        navigator.clipboard
            .writeText(contact)
            .then(() => {
                enqueueSnackbar({
                    variant: 'success',
                    message: 'E-mail copied',
                });
            })
            .catch(() => {
                enqueueSnackbar({
                    variant: 'error',
                    message: 'Unable to copy e-mail to clipboard',
                });
            });
    };

    const tooltipTitle = (
        <UserProfile
            containerBoxProps={{
                width: '260px',
                maxHeight: '180px',
                overflow: 'auto',
            }}
            bio={user.bio}
            institution={user.institution}
            fullname={user.fullname}
            username={user.username}
            avatar={user.avatar}
            email={user.email}
        />
    );

    if (variant === 'dense') {
        const resolvedDisplayName = resolveAvatarProfileDisplayName(user, displayName);

        return (
            <Tooltip
                arrow
                placement="bottom"
                slotProps={tooltipSlotProps}
                title={tooltipTitle}
                open={isTooltipOpen}
                onOpen={() => setIsTooltipOpen(true)}
                onClose={() => setIsTooltipOpen(false)}
            >
                <Chip
                    size="small"
                    variant="outlined"
                    avatar={<Avatar src={user.avatar} alt="" sx={{ width: 14, height: 14 }} />}
                    label={resolvedDisplayName}
                    onClick={handleClick}
                    clickable={!!user.email}
                    onDelete={onDelete}
                    deleteIcon={<CancelIcon onMouseOver={hideTooltip} />}
                    sx={{
                        height: 20,
                        maxWidth: '100%',
                        minWidth: 0,
                        '& .MuiChip-avatar': { width: 14, height: 14, ml: 0.5, mr: '0px' },
                        '& .MuiChip-deleteIcon': { fontSize: 14, mr: 0.25 },
                        '& .MuiChip-label': {
                            fontSize: '11px',
                            px: 0.75,
                            minWidth: 0,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        },
                    }}
                />
            </Tooltip>
        );
    }

    const resolvedDisplayName = resolveAvatarProfileDisplayName(user, displayName);

    return (
        <Box sx={profileContainerSx}>
            <Box sx={innerProfileContainerSx}>
                <Tooltip
                    arrow
                    placement="bottom"
                    slotProps={tooltipSlotProps}
                    title={tooltipTitle}
                    open={isTooltipOpen}
                    onOpen={() => setIsTooltipOpen(true)}
                    onClose={() => setIsTooltipOpen(false)}
                >
                    <IconButton onClick={handleClick} sx={{ padding: 0, paddingBottom: 0.25 }}>
                        <Avatar src={user.avatar} sx={{ width: '30px', height: '30px' }} />
                    </IconButton>
                </Tooltip>

                {resolvedDisplayName && (
                    <Typography
                        variant="caption"
                        sx={{
                            width: '100%',
                            lineHeight: 'normal',
                            maxWidth: '72px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            textAlign: 'center',
                        }}
                    >
                        {resolvedDisplayName}
                    </Typography>
                )}
            </Box>
            {onDelete && (
                <ProfileCornerDeleteButton
                    onDelete={onDelete}
                    label={`remove ${resolvedDisplayName || 'user'}`}
                    onMouseOver={hideTooltip}
                />
            )}
        </Box>
    );
}

export default AvatarProfile;
