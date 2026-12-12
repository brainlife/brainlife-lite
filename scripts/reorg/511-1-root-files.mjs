#!/usr/bin/env node
import { movePaths } from './movePaths.mjs';

movePaths({
    'src/main.tsx': 'src/app/main.tsx',
    'src/App.tsx': 'src/app/App.tsx',
    'src/App.css': 'src/app/App.css',
    'src/index.css': 'src/app/index.css',
    'src/AppRoutes.tsx': 'src/app/AppRoutes.tsx',
    'src/axios.config.ts': 'src/app/axios.config.ts',
    'src/themeMui.ts': 'src/app/theme.ts',
    'src/appFont.ts': 'src/app/appFont.ts',
    'src/contexts/AuthContext.tsx': 'src/app/AuthContext.tsx',
    'src/contexts/AuthContext.helpers.ts': 'src/app/AuthContext.helpers.ts',
    'src/contexts/AuthContext.helpers.spec.ts': 'src/app/AuthContext.helpers.spec.ts',
    'src/guards/AdminRouteGuard.tsx': 'src/app/AdminRouteGuard.tsx',
    'src/guards/AuthRouteGuard.tsx': 'src/app/AuthRouteGuard.tsx',
    'src/guards/ProjectAgreementsGuard.tsx': 'src/app/ProjectAgreementsGuard.tsx',
    'src/guards/ProjectRouteGuard.tsx': 'src/app/ProjectRouteGuard.tsx',
    'src/guards/ValidationEngineRouteGuard.tsx': 'src/app/ValidationEngineRouteGuard.tsx',
    'src/legacyWebsocketManager.ts': 'src/lib/legacyWebsocketManager.ts',
    'src/OpenNeuro_Logo.png': 'src/assets/OpenNeuro_Logo.png',
});
