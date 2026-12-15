#!/usr/bin/env node
// P7 (#514) PR 4: split domains/datatype/Datatype.helpers.ts into files named for what they do.
// The declarations were cut and pasted into the new files by hand first.
import { moveExports } from './moveExports.mjs';

const from = 'src/domains/datatype/Datatype.helpers.ts';
const to = (name) => `src/domains/datatype/${name}.ts`;

moveExports([
    {
        symbols: ['datatypesAreCompatible', 'tagsMatch', 'normalizeDatatypeTagList', 'createDatatypeIdentifier'],
        from,
        to: to('datatypeCompatibility'),
    },
    { symbols: ['formatDatatypeToShortName', 'legacyBrainlifeStringToColor'], from, to: to('datatypeDisplay') },
    { symbols: ['summarizeDatatypes', 'datatypeShares', 'DatatypeTotal', 'DatatypeShare'], from, to: to('datatypeSummary') },
]);
