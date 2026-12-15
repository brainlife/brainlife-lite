import { describe, expect, it } from 'vitest';
import { dandiIdentifierHref, dandiLicenseLabel, dandiTermLabel } from './DANDIVersionSection.helpers';

describe('dandiTermLabel', () => {
    it('strips vocabulary prefixes and splits camel case', () => {
        expect(dandiTermLabel('dcite:Author')).toBe('Author');
        expect(dandiTermLabel('dcite:IsDescribedBy')).toBe('Is Described By');
        expect(dandiTermLabel('dandi:OpenAccess')).toBe('Open Access');
        expect(dandiTermLabel('dcite:JournalArticle')).toBe('Journal Article');
    });

    it('leaves already-human labels alone', () => {
        expect(dandiTermLabel('electrophysiological approach')).toBe('electrophysiological approach');
    });
});

describe('dandiLicenseLabel', () => {
    it('strips the SPDX prefix', () => {
        expect(dandiLicenseLabel('spdx:CC-BY-4.0')).toBe('CC-BY-4.0');
        expect(dandiLicenseLabel('CC0-1.0')).toBe('CC0-1.0');
    });
});

describe('dandiIdentifierHref', () => {
    it('returns http(s) identifiers as-is', () => {
        expect(dandiIdentifierHref('https://ror.org/01cwqze88')).toBe('https://ror.org/01cwqze88');
        expect(dandiIdentifierHref('http://purl.obolibrary.org/obo/NCBITaxon_10090')).toBe(
            'http://purl.obolibrary.org/obo/NCBITaxon_10090'
        );
    });

    it('builds DOI, ORCID, and ORCID-prefixed links', () => {
        expect(dandiIdentifierHref('doi:10.1016/j.neuron.2016.12.011')).toBe(
            'https://doi.org/10.1016/j.neuron.2016.12.011'
        );
        expect(dandiIdentifierHref('0000-0002-2990-9889')).toBe('https://orcid.org/0000-0002-2990-9889');
        expect(dandiIdentifierHref('orcid:0000-0002-2990-9889')).toBe('https://orcid.org/0000-0002-2990-9889');
    });

    it('returns undefined for unknown or empty identifiers', () => {
        expect(dandiIdentifierHref(undefined)).toBeUndefined();
        expect(dandiIdentifierHref('UBERON:0002421')).toBeUndefined();
        expect(dandiIdentifierHref('DANDI:000003')).toBeUndefined();
    });
});
