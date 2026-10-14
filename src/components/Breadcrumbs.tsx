import { BreadcrumbsProps, Link as MuiLink, Breadcrumbs as MuiBreadCrumbs, LinkProps, Typography } from '@mui/material';
import { Theme } from '@mui/material/styles';

import { Link } from 'react-router-dom';

import { SectionAccent } from './PageSection';

export interface IBreadcrumbItem {
    name: string | undefined;
    onClick?: () => void;
    path?: string;
    state?: unknown;
}

function LinkThatAcceptsReactRouterDomLink(
    props: LinkProps<'link', { component: typeof Link; to: string | undefined; state?: unknown }>
) {
    return <MuiLink {...props} />;
}

function Breadcrumbs({
    breadcrumbs,
    accent,
    ...props
}: { breadcrumbs: IBreadcrumbItem[]; accent?: SectionAccent } & BreadcrumbsProps) {
    const accentColorSx = accent ? { color: (theme: Theme) => theme.palette.section[accent] } : undefined;

    return (
        <MuiBreadCrumbs {...props}>
            {breadcrumbs.map((breadcrumb, index) => {
                const isLastItem = index === breadcrumbs.length - 1;

                if (isLastItem) {
                    return (
                        <Typography
                            key={index}
                            sx={{
                                maxWidth: {
                                    xs: '150px',
                                    lg: '400px',
                                },
                                overflow: 'hidden',
                                textWrap: 'nowrap',
                                textOverflow: 'ellipsis',
                                textTransform: 'capitalize',
                                ...accentColorSx,
                            }}
                        >
                            {breadcrumb.name}
                        </Typography>
                    );
                }

                return (
                    <LinkThatAcceptsReactRouterDomLink
                        key={index}
                        component={Link}
                        underline="hover"
                        state={breadcrumb.state}
                        to={breadcrumb.onClick ? undefined : breadcrumb.path}
                        onClick={(event) => {
                            if (breadcrumb.onClick) {
                                event.preventDefault();
                                breadcrumb.onClick();
                            }
                        }}
                        sx={{ textTransform: 'capitalize', ...accentColorSx }}
                        color={accent ? undefined : 'primary.dark'}
                    >
                        {breadcrumb.name}
                    </LinkThatAcceptsReactRouterDomLink>
                );
            })}
        </MuiBreadCrumbs>
    );
}

export default Breadcrumbs;
