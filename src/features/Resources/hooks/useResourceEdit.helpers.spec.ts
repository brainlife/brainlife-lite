import { parseResourceEnv } from './useResourceEdit.helpers';

describe('parseResourceEnv', () => {
    it('returns the key/value pairs from a JSON object', () => {
        expect(parseResourceEnv('{"FREESURFER_LICENSE": "abc", "THREADS": 4, "DEBUG": true}')).toEqual({
            envs: { FREESURFER_LICENSE: 'abc', THREADS: 4, DEBUG: true },
        });
    });

    it('treats blank text as no environment variables', () => {
        expect(parseResourceEnv('')).toEqual({ envs: {} });
        expect(parseResourceEnv('  \n ')).toEqual({ envs: {} });
    });

    it('reports text that is not valid JSON', () => {
        const result = parseResourceEnv('{"A": ');

        expect(result.envs).toBeUndefined();
        expect(result.error).toMatch(/valid JSON/i);
    });

    it.each(['[1, 2]', '"text"', '5', 'null'])('rejects %s because it is not a JSON object', (text) => {
        expect(parseResourceEnv(text)).toEqual({ error: 'ENV must be a JSON object of key/value pairs' });
    });

    it('rejects values that are not a string, number, or boolean', () => {
        expect(parseResourceEnv('{"A": {"nested": 1}}')).toEqual({
            error: 'ENV value for "A" must be a string, number, or boolean',
        });
    });
});
