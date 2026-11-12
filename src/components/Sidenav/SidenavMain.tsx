import { Box, Divider, Typography } from '@mui/material';
import { useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { SIDENAV_SECTIONS } from './Sidenav.types';
import { canUseValidationEngine } from '@/features/ValidationEngine/validationEngine';
import SidenavNavItem from './SidenavNavItem';

import useSidenavAppNavContext from './hooks/useSidenavAppNavContext';
import useSidenavDatatypeNavContext from './hooks/useSidenavDatatypeNavContext';
import useSidenavProjectNavContext from './hooks/useSidenavProjectNavContext';
import useSidenavPublicationNavContext from './hooks/useSidenavPublicationNavContext';
import useSidenavResourceNavContext from './hooks/useSidenavResourceNavContext';

function SidenavMain({ sidenavExpanded }: { sidenavExpanded: boolean }) {
    const { pathname } = useLocation();
    const [searchParams] = useSearchParams();
    const { auth } = useAuth();
    const projectNavContext = useSidenavProjectNavContext(pathname);
    const resourceNavContext = useSidenavResourceNavContext(pathname);
    const appNavContext = useSidenavAppNavContext(pathname);
    const datatypeNavContext = useSidenavDatatypeNavContext(pathname);
    const publicationNavContext = useSidenavPublicationNavContext(pathname);
    const navContext = useMemo(
        () => ({
            project: projectNavContext,
            resource: resourceNavContext,
            app: appNavContext,
            datatype: datatypeNavContext,
            publication: publicationNavContext,
        }),
        [appNavContext, datatypeNavContext, projectNavContext, publicationNavContext, resourceNavContext]
    );

    const sidenavSections = useMemo(() => {
        const isAuthenticated = !!auth.jwt;
        const isBrainlifeAdmin = auth.payload.scopes?.warehouse?.includes('admin') ?? false;

        const canAccessItem = (item: { requiresAuth?: boolean; requiresAdmin?: boolean; requiresEngine?: boolean }) => {
            if (item.requiresAuth && !isAuthenticated) return false;
            if (item.requiresAdmin && !isBrainlifeAdmin) return false;
            if (item.requiresEngine && !canUseValidationEngine(auth.payload.scopes?.warehouse)) return false;
            return true;
        };

        return SIDENAV_SECTIONS.filter((section) => !section.requiresAuth || isAuthenticated)
            .map((section) => ({
                ...section,
                items: section.items.filter(canAccessItem).map((item) => {
                    const actionAllowed =
                        !!item.action &&
                        (!item.action.requiresWarehouseScope ||
                            !!auth.payload.scopes?.warehouse?.includes(item.action.requiresWarehouseScope)) &&
                        (!item.action.requiresAmarettiScope ||
                            !!auth.payload.scopes?.amaretti?.includes(item.action.requiresAmarettiScope));

                    return {
                        ...item,
                        action: actionAllowed ? item.action : undefined,
                        children: item.children?.filter(canAccessItem),
                    };
                }),
            }))
            .filter((section) => section.items.length > 0);
    }, [auth.jwt, auth.payload.scopes?.amaretti, auth.payload.scopes?.warehouse]);

    return (
        <Box sx={{ pb: 1 }}>
            {sidenavSections.map((section, sectionIndex) => (
                <Box
                    key={section.title ?? sectionIndex}
                    sx={{ mb: sectionIndex < sidenavSections.length - 1 ? 0.5 : 0 }}
                >
                    {sidenavExpanded
                        ? section.title && (
                              <Typography
                                  variant="caption"
                                  sx={{
                                      display: 'block',
                                      px: 0.5,
                                      pt: sectionIndex === 0 ? 0.5 : 1.25,
                                      pb: 0.5,
                                      ml: 1,
                                      letterSpacing: '0.06em',
                                      textTransform: 'uppercase',
                                      fontSize: '10px',
                                  }}
                              >
                                  {section.title}
                              </Typography>
                          )
                        : sectionIndex > 0 && <Divider sx={{ bgcolor: 'grey.800', width: 28, mx: 'auto', my: 0.75 }} />}

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                        {section.items.map((item) => (
                            <SidenavNavItem
                                key={item.name}
                                item={item}
                                sidenavExpanded={sidenavExpanded}
                                pathname={pathname}
                                searchParams={searchParams}
                                navContext={navContext}
                            />
                        ))}
                    </Box>
                </Box>
            ))}
        </Box>
    );
}

export default SidenavMain;
