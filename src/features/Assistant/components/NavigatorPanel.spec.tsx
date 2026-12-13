import TestingBrowserRouterWrapper from '@/../tests/utils/TestingBrowserRouterWrapper';
import { AppRoutesContext } from '@/app/AppRoutesContext';
import { render, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import NavigatorPanel from './NavigatorPanel';

// The real AppRoutes drags the whole app (plotly etc.) into jsdom; the point here is
// the router nesting, so the context supplies real <Routes> as a probe.
const probeRoutes = (
    <Routes>
        <Route path="/probe" element={<div>probe-ok</div>} />
        <Route path="*" element={<div>fallback</div>} />
    </Routes>
);

describe('NavigatorPanel', () => {
    it('mounts a MemoryRouter inside an outer Router and matches the panel route', () => {
        // react-router v6 forbids nested Routers; NavigatorPanel resets the internal
        // contexts to allow it — this render throws if that workaround breaks.
        render(
            <AppRoutesContext.Provider value={probeRoutes}>
                <NavigatorPanel route="/probe" />
            </AppRoutesContext.Provider>,
            { wrapper: TestingBrowserRouterWrapper }
        );
        // matched against the panel's memory location, not the outer router's '/'
        expect(screen.getByText('probe-ok')).toBeInTheDocument();
    });

    it('renders no routes when App has not provided any', () => {
        render(<NavigatorPanel route="/probe" />, { wrapper: TestingBrowserRouterWrapper });
        expect(screen.queryByText('probe-ok')).not.toBeInTheDocument();
    });
});
