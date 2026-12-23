import { parseEnvs, stringifyEnvs } from './resourceEnvs.helpers';

describe('resourceEnvs helpers', () => {
    it('parses a JSON object', () => {
        expect(parseEnvs('{"A": "1", "B": 2}')).toEqual({ envs: { A: '1', B: 2 } });
    });

    it('treats empty text as no variables', () => {
        expect(parseEnvs('  ')).toEqual({ envs: {} });
    });

    it('rejects invalid JSON, arrays and primitives', () => {
        expect(parseEnvs('{oops')).toHaveProperty('error');
        expect(parseEnvs('[1]')).toHaveProperty('error');
        expect(parseEnvs('"x"')).toHaveProperty('error');
        expect(parseEnvs('null')).toHaveProperty('error');
    });

    it('stringifies envs with 4-space indent, empty for none', () => {
        expect(stringifyEnvs({ A: 'x' })).toBe('{\n    "A": "x"\n}');
        expect(stringifyEnvs({})).toBe('');
        expect(stringifyEnvs(undefined)).toBe('');
    });
});
