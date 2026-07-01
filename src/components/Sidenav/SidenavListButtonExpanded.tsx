import { Box, Button, ButtonOwnProps, IconButton, Typography } from '@mui/material';
import { ChevronRight } from 'lucide-react';
import { MouseEventHandler } from 'react';
import { Link } from 'react-router-dom';
import { ISidenavNavLink } from './Sidenav.types';
import ButtonThatAcceptsReactRouterDomLink from '../ButtonThatAcceptsReactRouterDomLink';

const NAV_ICON_SLOT_WIDTH = 20;

const navButtonSx = {
    color: 'primary.contrastText',
    py: 0.75,
    minHeight: 36,
    borderRadius: 1,
    justifyContent: 'flex-start',
    textTransform: 'none',
} as const;

const disabledNavSx = {
    color: 'text.secondary',
    cursor: 'default',
    pointerEvents: 'none',
    bgcolor: 'transparent',
    '&:hover': { bgcolor: 'transparent' },
    '&.Mui-disabled': {
        color: 'text.secondary',
        bgcolor: 'transparent',
    },
} as const;

const expandableMainButtonSx = {
    ...navButtonSx,
    flex: 1,
    minWidth: 0,
    px: 1.5,
    borderRadius: '4px 0 0 4px',
    justifyContent: 'flex-start',
} as const;

const expandableChevronButtonSx = {
    ...navButtonSx,
    minWidth: 32,
    width: 32,
    px: 0,
    borderRadius: '0 4px 4px 0',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
} as const;

type SidenavListButtonExpandedProps = ButtonOwnProps & {
    selected?: boolean;
    disabled?: boolean;
    isChild?: boolean;
    hasChildren?: boolean;
    childrenOpen?: boolean;
    onToggleChildren?: () => void;
    onClick?: MouseEventHandler<HTMLButtonElement | HTMLLinkElement>;
} & Omit<ISidenavNavLink, 'matchPath' | 'buttonProps' | 'requiresAuth'>;

function SidenavListButtonExpanded({
    selected,
    disabled = false,
    isChild = false,
    hasChildren = false,
    childrenOpen = false,
    onToggleChildren,
    icon,
    name,
    path,
    onClick,
    ...props
}: SidenavListButtonExpandedProps) {
    const isExpandable = hasChildren && !!onToggleChildren;
    const isActionButton = !disabled && !path && !!onClick && !isExpandable;
    const isDisabled = disabled || (!path && !onClick && !isExpandable);
    const mainIsNavLink = !disabled && !!path;

    const interactiveSx = selected
        ? { bgcolor: 'primary.light' }
        : { bgcolor: 'transparent', '&:hover': { bgcolor: 'primary.dark' } };

    const mainLabel = (
        <>
            {(!isChild || icon) && (
                <Box
                    display="flex"
                    alignItems="center"
                    sx={{
                        mr: 1.5,
                        minWidth: NAV_ICON_SLOT_WIDTH,
                        justifyContent: 'center',
                        color: 'inherit',
                        flexShrink: 0,
                    }}
                >
                    {icon}
                </Box>
            )}
            <Typography
                variant="body2"
                sx={{
                    color: 'inherit',
                    fontWeight: selected ? 600 : 400,
                    lineHeight: 1.3,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    flex: 1,
                    minWidth: 0,
                    textAlign: 'left',
                }}
            >
                {name}
            </Typography>
        </>
    );

    if (isExpandable) {
        const mainSx = {
            ...expandableMainButtonSx,
            ...(disabled ? disabledNavSx : interactiveSx),
            ...props.sx,
        };

        const chevronSx = {
            ...expandableChevronButtonSx,
            ...(disabled ? disabledNavSx : interactiveSx),
        };

        return (
            <Box sx={{ display: 'flex', width: '100%', minWidth: 0, alignItems: 'stretch' }}>
                {mainIsNavLink ? (
                    <ButtonThatAcceptsReactRouterDomLink
                        {...props}
                        onClick={onClick}
                        variant="text"
                        component={Link}
                        to={path}
                        sx={mainSx}
                    >
                        {mainLabel}
                    </ButtonThatAcceptsReactRouterDomLink>
                ) : (
                    <Button {...props} variant="text" aria-disabled={disabled} sx={mainSx}>
                        {mainLabel}
                    </Button>
                )}
                <IconButton
                    onClick={onToggleChildren}
                    disabled={disabled}
                    aria-label={childrenOpen ? `Collapse ${name}` : `Expand ${name}`}
                    aria-expanded={childrenOpen}
                    sx={chevronSx}
                >
                    <ChevronRight
                        size={16}
                        style={{
                            transition: 'transform 0.2s ease',
                            transform: childrenOpen ? 'rotate(90deg)' : 'rotate(0deg)',
                        }}
                    />
                </IconButton>
            </Box>
        );
    }

    const buttonSx = {
        ...navButtonSx,
        ...(isDisabled ? disabledNavSx : interactiveSx),
        px: isChild ? 1.25 : 1.5,
        pl: isChild ? (icon ? 3.5 : 7.5) : 1.5,
        mx: 0,
        width: '100%',
        minWidth: 0,
        display: 'flex',
        alignItems: 'center',
        ...props.sx,
    };

    if (isActionButton) {
        return (
            <Button {...props} onClick={onClick} variant="text" sx={buttonSx}>
                {mainLabel}
            </Button>
        );
    }

    if (isDisabled) {
        return (
            <Button {...props} variant="text" aria-disabled sx={buttonSx}>
                {mainLabel}
            </Button>
        );
    }

    return (
        <ButtonThatAcceptsReactRouterDomLink
            {...props}
            onClick={onClick}
            variant="text"
            component={Link}
            to={path!}
            sx={buttonSx}
        >
            {mainLabel}
        </ButtonThatAcceptsReactRouterDomLink>
    );
}

export default SidenavListButtonExpanded;
