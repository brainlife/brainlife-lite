import { Box } from '@mui/material';
import { useContext, useEffect, useRef } from 'react';
import { MemoryRouter, UNSAFE_LocationContext, UNSAFE_RouteContext, useNavigate } from 'react-router-dom';
import { AppRoutesContext } from '@/app/AppRoutesContext';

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
    const appRoutes = useContext(AppRoutesContext);
    return (
        <Box
            sx={{
                height: '100%',
                overflow: 'auto',
                // offsetParent for pages sizing via offsetTop (e.g. ProjectPipeline's
                // calc(100vh - offsetTop)): keeps their offset small so they render tall
                // and scroll here, instead of collapsing to zero height.
                position: 'relative',
                // query container: pageStyles' @container margins resolve against
                // the panel width here instead of the main content area
                containerType: 'inline-size',
                bgcolor: 'background.paper',
                color: 'text.primary',
            }}
        >
            {/* react-router v6 forbids a <Router> inside another <Router>: reset its
                internal contexts so the MemoryRouter mounts as if at the app root.
                ponytail: UNSAFE_ internals, pinned to react-router-dom 6.21 — revisit on upgrade. */}
            <UNSAFE_LocationContext.Provider value={null as never}>
                <UNSAFE_RouteContext.Provider value={{ outlet: null, matches: [], isDataRoute: false }}>
                    <MemoryRouter initialEntries={[route]}>
                        <RouteSync route={route} />
                        {appRoutes}
                    </MemoryRouter>
                </UNSAFE_RouteContext.Provider>
            </UNSAFE_LocationContext.Provider>
        </Box>
    );
}

export default NavigatorPanel;
