#!/usr/bin/env node
// P7 (#514) PR 4: MS_PER_HOUR moved by hand from lib/timeAgo to lib/durations; point its importers there.
import { moveExports } from './moveExports.mjs';

moveExports([{ symbols: ['MS_PER_HOUR'], from: 'src/lib/timeAgo.ts', to: 'src/lib/durations.ts' }]);
