import TestingBrowserRouterWrapper from '@/../tests/utils/TestingBrowserRouterWrapper';
import { render, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import NavigatorPanel from './NavigatorPanel';

// The real AppRouteList drags the whole app (plotly etc.) into jsdom; the point here is
// the router nesting, so probe with real <Routes> instead.
vi.mock('@/app/AppRouteList', () => ({
    default: () => (
        <Routes>
            <Route path="/probe" element={<div>probe-ok</div>} />
            <Route path="*" element={<div>fallback</div>} />
        </Routes>
    ),
}));

describe('NavigatorPanel', () => {
    it('mounts a MemoryRouter inside an outer Router and matches the panel route', () => {
        // react-router v6 forbids nested Routers; NavigatorPanel resets the internal
        // contexts to allow it — this render throws if that workaround breaks.
        render(<NavigatorPanel route="/probe" />, { wrapper: TestingBrowserRouterWrapper });
        // matched against the panel's memory location, not the outer router's '/'
        expect(screen.getByText('probe-ok')).toBeInTheDocument();
    });
});
