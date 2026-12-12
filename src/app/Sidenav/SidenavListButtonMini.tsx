import { Box, Button, ButtonOwnProps, Tooltip } from '@mui/material';
import { MouseEventHandler } from 'react';
import { Link } from 'react-router-dom';
import { ISidenavNavLink } from './Sidenav.types';
import ButtonThatAcceptsReactRouterDomLink from '@/components/ButtonThatAcceptsReactRouterDomLink';

const navButtonSx = {
    color: 'inherit',
    py: 0.25,
    minHeight: 28,
    borderRadius: 1,
    justifyContent: 'flex-start',
    textTransform: 'none',
} as const;

const disabledNavSx = {
    cursor: 'default',
    pointerEvents: 'none',
    bgcolor: 'transparent',
    '&:hover': { bgcolor: 'transparent' },
    '&.Mui-disabled': {
        bgcolor: 'transparent',
    },
} as const;

type SidenavListButtonMiniProps = ButtonOwnProps & {
    selected?: boolean;
    disabled?: boolean;
    onClick?: MouseEventHandler<HTMLButtonElement | HTMLLinkElement>;
} & Omit<ISidenavNavLink, 'matchPath' | 'buttonProps' | 'requiresAuth'>;

function SidenavListButtonMini({
    selected,
    disabled = false,
    icon,
    name,
    path,
    onClick,
    ...props
}: SidenavListButtonMiniProps) {
    const isNavLink = !disabled && !!path && !onClick;
    const isDisabled = disabled || (!path && !onClick);
    const tooltipTitle = disabled ? `${name} (coming soon)` : name;

    const interactiveSx = selected
        ? { bgcolor: 'action.selected' }
        : { bgcolor: 'transparent', '&:hover': { bgcolor: 'action.hover' } };

    const buttonSx = {
        ...navButtonSx,
        width: '100%',
        minWidth: 0,
        px: 0,
        mx: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        ...(isDisabled ? disabledNavSx : interactiveSx),
        ...props.sx,
    };

    return (
        <Tooltip title={tooltipTitle} placement="right">
            <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                {isNavLink ? (
                    <ButtonThatAcceptsReactRouterDomLink
                        {...props}
                        onClick={onClick}
                        variant="text"
                        component={Link}
                        to={path}
                        sx={buttonSx}
                    >
                        {icon}
                    </ButtonThatAcceptsReactRouterDomLink>
                ) : (
                    <Button
                        {...props}
                        onClick={isDisabled ? undefined : onClick}
                        variant="text"
                        aria-disabled={isDisabled}
                        sx={buttonSx}
                    >
                        {icon}
                    </Button>
                )}
            </Box>
        </Tooltip>
    );
}

export default SidenavListButtonMini;
