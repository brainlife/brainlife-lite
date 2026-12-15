import { describe, expect, it } from 'vitest';
import { buildVisualizationDataUrl, buildVisualizationListUrl } from './Publication.helpers';

describe('publication visualization URLs', () => {
    it('encodes nested visualization paths without losing separators', () => {
        expect(buildVisualizationDataUrl('pub id', 'group/id', 2, 'tracts/left bundle.tck')).toContain(
            'pub/pub%20id/viz-data/group%2Fid/2/tracts/left%20bundle.tck'
        );
    });

    it('builds the file list address for one visualization', () => {
        expect(buildVisualizationListUrl('pub id', 'group/id', 2)).toMatch(
            /pub\/pub%20id\/viz-data-list\/group%2Fid\/2$/
        );
    });
});
