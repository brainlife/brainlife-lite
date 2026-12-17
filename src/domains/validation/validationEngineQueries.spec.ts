import { engineApi } from './validationEngine';
import { validationEngineQueries } from './validationEngineQueries';

vi.mock('./validationEngine', () => ({ engineApi: { distributions: vi.fn() } }));

describe('validationEngineQueries.distributions', () => {
    it('keys the request by user, comparison and team ids', () => {
        const options = validationEngineQueries.distributions('u', 'k', ['a', 'b']);
        expect(options.queryKey).toEqual(['validation-engine', 'distributions', 'u', 'k', ['a', 'b']]);
        expect(options.retry).toBe(false);
        expect(options.staleTime).toBe(60000);
    });

    it('fetches the distributions for the comparison and ids with the abort signal', async () => {
        const signal = new AbortController().signal;
        const options = validationEngineQueries.distributions('u', 'k', ['a']);
        await (options.queryFn as (context: { signal: AbortSignal }) => Promise<unknown>)({ signal });
        expect(engineApi.distributions).toHaveBeenCalledWith('k', ['a'], signal);
    });

    it('is only enabled with a comparison key and at least one id', () => {
        expect(validationEngineQueries.distributions('u', 'k', ['a']).enabled).toBe(true);
        expect(validationEngineQueries.distributions('u', '', ['a']).enabled).toBe(false);
        expect(validationEngineQueries.distributions('u', 'k', []).enabled).toBe(false);
    });
});
