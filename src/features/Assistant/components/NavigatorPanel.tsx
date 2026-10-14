import { Box } from '@mui/material';
import { useEffect, useRef } from 'react';
import { MemoryRouter, UNSAFE_LocationContext, UNSAFE_RouteContext, useNavigate } from 'react-router-dom';
import AppRoutes from '@/AppRoutes';

// Follows agent-driven route changes. navigate() (not key-remount) preserves
// in-panel history and scroll/tab state. Compares against the last APPLIED route
// (not effect deps alone): in-panel user navigation changes navigate's identity,
// which re-fires the effect — without the ref it would snap back to the agent route.
function RouteSync({ route }: { route: string }) {
    const navigate = useNavigate();
    const applied = useRef(route); // initialEntries already rendered the first route
    useEffect(() => {
        if (applied.current === route) return;
        applied.current = route;
        navigate(route);
    }, [route, navigate]);
    return null;
}

// ponytail: same-route re-sends don't re-navigate (string-equal dep);
// add a nonce to panel content if that ever matters.
function NavigatorPanel({ route }: { route: string }) {
    return (
        <Box
            sx={{
                height: '100%',
                overflow: 'auto',
                // offsetParent for pages sizing via offsetTop (e.g. ProjectPipeline's
                // calc(100vh - offsetTop)): keeps their offset small so they render tall
                // and scroll here, instead of collapsing to zero height.
                position: 'relative',
                // query container: AppRoutesStyles' @container margins resolve against
                // the panel width here instead of the main content area
                containerType: 'inline-size',
                bgcolor: 'background.paper',
                color: 'text.primary',
                // ponytail: the Assistant panel area (Assistant.tsx) overrides these palette
                // CSS vars to dark values; reset the exact set it overrides back to the light
                // theme so app pages render normally. Drifts if the theme changes — one panel, fine.
                '--mui-palette-background-paper': '#fff',
                '--mui-palette-grey-100': '#f5f5f5',
                '--mui-palette-grey-200': '#eeeeee',
                '--mui-palette-grey-300': '#e0e0e0',
                '--mui-palette-grey-900': '#212121',
                '--mui-palette-text-primary': '#2D3748',
                '--mui-palette-text-secondary': '#718096',
                '--mui-palette-action-hover': 'rgba(0, 0, 0, 0.04)',
            }}
        >
            {/* react-router v6 forbids a <Router> inside another <Router>: reset its
                internal contexts so the MemoryRouter mounts as if at the app root.
                ponytail: UNSAFE_ internals, pinned to react-router-dom 6.21 — revisit on upgrade. */}
            <UNSAFE_LocationContext.Provider value={null as never}>
                <UNSAFE_RouteContext.Provider value={{ outlet: null, matches: [], isDataRoute: false }}>
                    <MemoryRouter initialEntries={[route]}>
                        <RouteSync route={route} />
                        <AppRoutes />
                    </MemoryRouter>
                </UNSAFE_RouteContext.Provider>
            </UNSAFE_LocationContext.Provider>
        </Box>
    );
}

export default NavigatorPanel;
