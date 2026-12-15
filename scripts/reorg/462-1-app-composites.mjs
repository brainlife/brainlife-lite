#!/usr/bin/env node
import { movePaths } from './movePaths.mjs';

movePaths({
    'src/domains/app/AppIODiagram.tsx': 'src/composites/AppIODiagram.tsx',
    'src/domains/app/DisplayAppSummary.tsx': 'src/composites/DisplayAppSummary.tsx',
    'src/features/Assistant/components/NavigatorPanel.tsx': 'src/app/NavigatorPanel.tsx',
    'src/features/Assistant/components/NavigatorPanel.spec.tsx': 'src/app/NavigatorPanel.spec.tsx',
});
