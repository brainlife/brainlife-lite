#!/usr/bin/env node
import { movePaths } from './movePaths.mjs';

const sidenavFiles = [
    'ColorModeToggle.tsx',
    'Sidenav.helpers.spec.ts',
    'Sidenav.helpers.ts',
    'Sidenav.styles.css',
    'Sidenav.tsx',
    'Sidenav.types.tsx',
    'SidenavDocsLink.tsx',
    'SidenavFooter.tsx',
    'SidenavListButton.tsx',
    'SidenavListButtonExpanded.tsx',
    'SidenavListButtonMini.tsx',
    'SidenavListItemPopupMenu.tsx',
    'SidenavMain.tsx',
    'SidenavNavItem.tsx',
    'useBrainlifeLogo.tsx',
    'useSidenavAppNavContext.tsx',
    'useSidenavDatatypeNavContext.tsx',
    'useSidenavProjectNavContext.tsx',
    'useSidenavPublicationNavContext.tsx',
    'useSidenavResourceNavContext.tsx',
];

movePaths({
    ...Object.fromEntries(sidenavFiles.map((file) => [`src/components/Sidenav/${file}`, `src/app/Sidenav/${file}`])),
    'src/components/CommandPalette.tsx': 'src/app/CommandPalette.tsx',
    'src/components/CommandPalette.spec.tsx': 'src/app/CommandPalette.spec.tsx',
    'src/components/CommandPalette.helpers.ts': 'src/app/CommandPalette.helpers.ts',
    'src/components/CommandPalette.helpers.spec.ts': 'src/app/CommandPalette.helpers.spec.ts',
    'src/components/LoadingSnackbar.tsx': 'src/app/LoadingSnackbar.tsx',
    'src/components/ScrollLock.tsx': 'src/app/ScrollLock.tsx',
    'src/components/Layout/ScopePage.tsx': 'src/app/ScopePage.tsx',
});
