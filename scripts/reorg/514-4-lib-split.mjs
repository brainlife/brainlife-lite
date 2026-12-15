#!/usr/bin/env node
// P7 (#514) PR 4: split lib/common.ts and lib/helper.ts, then point imports at the new homes.
// The declarations were cut and pasted into the new files by hand first.
import { moveExports } from './moveExports.mjs';

const move = (symbols, from, to) => ({ symbols, from: `src/lib/${from}.ts`, to });

moveExports([
    { symbols: ['formatSubjectSession'], from: 'src/lib/common.ts', to: 'src/domains/dataset/Dataset.helpers.ts' },
    { symbols: ['getCopyErrorMessage'], from: 'src/lib/helper.ts', to: 'src/domains/dataset/Dataset.helpers.ts' },
    move(['toAPIRequestParams', 'IQueryFilters'], 'common', 'src/lib/apiRequestParams.ts'),
    move(['getId', 'isMongoId'], 'common', 'src/lib/mongoId.ts'),
    move(['escapeRegExp'], 'common', 'src/lib/escapeRegExp.ts'),
    move(['downloadFile'], 'helper', 'src/lib/downloadFile.ts'),
    move(['retryUnlessRefused'], 'helper', 'src/lib/queryRetry.ts'),
    move(['timeAgo', 'MS_PER_HOUR'], 'helper', 'src/lib/timeAgo.ts'),
    move(['percentChange'], 'helper', 'src/lib/percentChange.ts'),
    move(['paginateItems'], 'helper', 'src/lib/paginateItems.ts'),
]);
